import express from "express";
import connectDB from "../lib/db.js";
import Order, { ORDER_STATUSES } from "../models/Order.js";
import Booking from "../models/Booking.js";
import Trial from "../models/Trial.js";
import User from "../models/User.js";
import "../models/Fabric.js";
import "../models/Measurement.js";
import { requireAuth } from "../middleware/auth.js";
import createNotification from "../lib/createNotification.js";

const router = express.Router();

// GET /api/orders
router.get("/", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const user = req.user;
    let orders;

    if (user.role === "tailor") {
      orders = await Order.find({
        $or: [{ tailorId: user._id }, { tailorId: null }],
      })
        .populate({
          path: "bookingId",
          populate: [
            { path: "fabricId", select: "name category color pricePerMeter" },
            { path: "measurementId", select: "garmentType chest waist" },
          ],
        })
        .populate("customerId", "name email phone")
        .populate("trialId", "status confirmedDate confirmedTime")
        .sort({ createdAt: -1 });
    } else {
      orders = await Order.find({ customerId: user._id })
        .populate({
          path: "bookingId",
          populate: [
            { path: "fabricId", select: "name category color pricePerMeter" },
            { path: "measurementId", select: "garmentType chest waist" },
          ],
        })
        .populate("trialId", "status confirmedDate confirmedTime")
        .sort({ createdAt: -1 });
    }

    return res.json({ orders });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch orders" });
  }
});

// POST /api/orders
router.post("/", requireAuth, async (req, res) => {
  try {
    const user = req.user;
    if (user.role === "tailor" || user.role === "admin") {
      return res.status(403).json({ message: "Only customers can create orders" });
    }

    await connectDB();
    const { bookingId } = req.body;
    if (!bookingId) {
      return res.status(400).json({ message: "Booking ID is required" });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    if (String(booking.customerId) !== String(user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const existing = await Order.findOne({ bookingId });
    if (existing) {
      return res.status(409).json({ message: "An order already exists for this booking" });
    }

    const trial = await Trial.findOne({ bookingId, customerId: user._id }).sort({ createdAt: -1 });

    const order = await Order.create({
      customerId: user._id,
      bookingId,
      tailorId: booking.tailorId || null,
      trialId: trial ? trial._id : null,
      orderStatus: "Order Placed",
      deliveryDate: booking.deliveryDate || null,
    });

    const populated = await Order.findById(order._id)
      .populate({
        path: "bookingId",
        populate: [
          { path: "fabricId", select: "name category color pricePerMeter" },
          { path: "measurementId", select: "garmentType chest waist" },
        ],
      })
      .populate("trialId", "status confirmedDate confirmedTime");

    await createNotification({
      userId: user._id,
      title: "Order Placed",
      message: `Your bespoke order #${order._id.toString().slice(-6).toUpperCase()} has been placed. Current status: Order Placed.`,
      type: "Order",
      relatedId: order._id,
    });

    return res.status(201).json({ order: populated, message: "Order placed successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to create order" });
  }
});

// GET /api/orders/:id
router.get("/:id", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const order = await Order.findById(req.params.id)
      .populate({
        path: "bookingId",
        populate: [
          { path: "fabricId", select: "name category color pricePerMeter" },
          { path: "measurementId", select: "garmentType chest waist" },
        ],
      })
      .populate("customerId", "name email phone")
      .populate("trialId", "status confirmedDate confirmedTime");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (req.user.role === "tailor") {
      if (order.tailorId && String(order.tailorId) !== String(req.user._id)) {
        return res.status(403).json({ message: "Forbidden: order belongs to another tailor" });
      }
    } else if (String(order.customerId._id || order.customerId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    return res.json({ order });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch order" });
  }
});

// PUT /api/orders/:id
router.put("/:id", requireAuth, async (req, res) => {
  try {
    if (req.user.role !== "tailor") {
      return res.status(403).json({ message: "Only tailor can update orders" });
    }

    await connectDB();
    const freshUser = await User.findById(req.user._id);
    if (!freshUser || freshUser.role !== "tailor") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    if (order.tailorId && String(order.tailorId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden: order belongs to another tailor" });
    }
    if (!order.tailorId) {
      order.tailorId = req.user._id;
    }

    const { orderStatus, deliveryDate, totalAmount } = req.body;

    if (orderStatus !== undefined) {
      if (!ORDER_STATUSES.includes(orderStatus)) {
        return res.status(400).json({ message: "Invalid order status" });
      }
      order.orderStatus = orderStatus;
    }

    if (deliveryDate !== undefined) {
      const d = new Date(deliveryDate);
      if (isNaN(d.getTime())) {
        return res.status(400).json({ message: "Invalid delivery date" });
      }
      order.deliveryDate = d;
    }

    if (totalAmount !== undefined) {
      const amt = Number(totalAmount);
      if (isNaN(amt) || amt < 0) {
        return res.status(400).json({ message: "Invalid total amount" });
      }
      order.totalAmount = amt;
    }

    await order.save();

    const updated = await Order.findById(order._id)
      .populate({
        path: "bookingId",
        populate: [{ path: "fabricId", select: "name category color pricePerMeter" }],
      })
      .populate("customerId", "name email phone")
      .populate("trialId", "status confirmedDate confirmedTime");

    if (orderStatus) {
      await createNotification({
        userId: order.customerId,
        title: "Order Status Updated",
        message: `Your order #${order._id.toString().slice(-6).toUpperCase()} status is now: ${orderStatus}.`,
        type: "Order",
        relatedId: order._id,
      });
    }

    return res.json({ order: updated, message: "Order updated successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to update order" });
  }
});

export default router;
