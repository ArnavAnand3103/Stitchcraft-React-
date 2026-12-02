import express from "express";
import mongoose from "mongoose";
import crypto from "crypto";
import Razorpay from "razorpay";
import connectDB from "../lib/db.js";
import Payment, { PAYMENT_STATUSES, PAYMENT_METHODS } from "../models/Payment.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import "../models/Booking.js";
import "../models/Fabric.js";
import { requireAuth, requireTailor } from "../middleware/auth.js";
import createNotification, { notifyTailors } from "../lib/createNotification.js";

const router = express.Router();

function getRazorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) return null;
  return {
    keyId,
    keySecret,
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
  };
}

async function getTotalPaid(orderId) {
  const result = await Payment.aggregate([
    {
      $match: {
        orderId: new mongoose.Types.ObjectId(String(orderId)),
        paymentStatus: "Successful",
      },
    },
    { $group: { _id: null, totalPaid: { $sum: "$amount" } } },
  ]);
  return result[0]?.totalPaid || 0;
}

// GET /api/payments/stats — tailor only
router.get("/stats", requireTailor, async (req, res) => {
  try {
    await connectDB();
    const revenueAgg = await Payment.aggregate([
      { $match: { paymentStatus: "Successful" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const totalRevenue = revenueAgg[0]?.total || 0;

    const totalPayments = await Payment.countDocuments();
    const pendingPayments = await Payment.countDocuments({ paymentStatus: "Pending" });
    const successfulPayments = await Payment.countDocuments({ paymentStatus: "Successful" });

    const ordersWithAmount = await Order.find({ totalAmount: { $gt: 0 } }).select("_id totalAmount");

    let outstanding = 0;
    if (ordersWithAmount.length > 0) {
      const paidByOrder = await Payment.aggregate([
        {
          $match: {
            orderId: { $in: ordersWithAmount.map((o) => o._id) },
            paymentStatus: "Successful",
          },
        },
        { $group: { _id: "$orderId", totalPaid: { $sum: "$amount" } } },
      ]);
      const paidMap = {};
      paidByOrder.forEach((r) => {
        paidMap[String(r._id)] = r.totalPaid;
      });
      ordersWithAmount.forEach((o) => {
        const paid = paidMap[String(o._id)] || 0;
        outstanding += Math.max(0, o.totalAmount - paid);
      });
    }

    return res.json({
      stats: {
        totalRevenue,
        totalPayments,
        pendingPayments,
        successfulPayments,
        outstanding,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch payment stats" });
  }
});

// GET /api/payments
router.get("/", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const user = req.user;
    let payments;

    if (user.role === "tailor") {
      payments = await Payment.find()
        .populate("customerId", "name email phone")
        .populate({
          path: "orderId",
          select: "totalAmount orderStatus bookingId",
          populate: {
            path: "bookingId",
            select: "garmentType fabricId",
            populate: { path: "fabricId", select: "name" },
          },
        })
        .sort({ createdAt: -1 });
    } else {
      payments = await Payment.find({ customerId: user._id })
        .populate({
          path: "orderId",
          select: "totalAmount orderStatus bookingId",
          populate: {
            path: "bookingId",
            select: "garmentType fabricId",
            populate: { path: "fabricId", select: "name" },
          },
        })
        .sort({ createdAt: -1 });
    }

    const orderIds = [
      ...new Set(payments.map((p) => String(p.orderId?._id || p.orderId))),
    ].filter(Boolean);

    const successfulAgg = orderIds.length
      ? await Payment.aggregate([
          {
            $match: {
              orderId: { $in: orderIds.map((id) => new mongoose.Types.ObjectId(id)) },
              paymentStatus: "Successful",
            },
          },
          { $group: { _id: "$orderId", totalPaid: { $sum: "$amount" } } },
        ])
      : [];

    const paidMap = {};
    successfulAgg.forEach((r) => {
      paidMap[String(r._id)] = r.totalPaid;
    });

    const enriched = payments.map((p) => {
      const obj = p.toObject();
      const oid = String(obj.orderId?._id || obj.orderId);
      const totalAmt = obj.orderId?.totalAmount || 0;
      const paid = paidMap[oid] || 0;
      obj.paidAmount = paid;
      obj.remainingAmount = Math.max(0, totalAmt - paid);
      return obj;
    });

    return res.json({ payments: enriched });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch payments" });
  }
});

// POST /api/payments
router.post("/", requireAuth, async (req, res) => {
  try {
    const user = req.user;
    if (user.role === "tailor" || user.role === "admin") {
      return res.status(403).json({ message: "Only customers can submit payment records" });
    }

    await connectDB();
    const { orderId, amount, paymentMethod, note } = req.body;

    if (!orderId) {
      return res.status(400).json({ message: "Order is required" });
    }
    const numAmount = Number(amount);
    if (!numAmount || isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({ message: "Amount must be greater than zero" });
    }
    if (!paymentMethod || !PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({
        message: `Payment method must be one of: ${PAYMENT_METHODS.join(", ")}`,
      });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    if (String(order.customerId) !== String(user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const totalPaid = await getTotalPaid(orderId);
    const orderTotal = order.totalAmount || 0;
    if (orderTotal > 0) {
      const remaining = Math.max(0, orderTotal - totalPaid);
      if (numAmount > remaining) {
        return res.status(400).json({
          message: `Amount (₹${numAmount.toLocaleString()}) exceeds the remaining balance (₹${remaining.toLocaleString()}).`,
        });
      }
    }

    const payment = await Payment.create({
      customerId: user._id,
      orderId,
      amount: numAmount,
      paymentMethod,
      paymentStatus: "Successful",
      paymentDate: new Date(),
      note: note ? String(note).trim() : "",
    });

    const populated = await Payment.findById(payment._id)
      .populate("customerId", "name email phone")
      .populate({
        path: "orderId",
        select: "totalAmount orderStatus bookingId",
        populate: {
          path: "bookingId",
          select: "garmentType fabricId",
          populate: { path: "fabricId", select: "name" },
        },
      });

    const newTotalPaid = totalPaid + numAmount;
    const obj = populated.toObject();
    obj.paidAmount = newTotalPaid;
    obj.remainingAmount = Math.max(0, orderTotal - newTotalPaid);

    // Notify customer
    await createNotification({
      userId: user._id,
      title: "Payment Received",
      message: `Your payment of ₹${numAmount.toLocaleString()} via ${paymentMethod} for Order #${orderId.toString().slice(-6).toUpperCase()} was recorded successfully.`,
      type: "Payment",
      relatedId: payment._id,
    });

    // Notify approved tailors
    await notifyTailors({
      title: "New Payment Logged",
      message: `${user.name} recorded a payment of ₹${numAmount.toLocaleString()} via ${paymentMethod} for Order #${orderId.toString().slice(-6).toUpperCase()}.`,
      type: "Payment",
      relatedId: payment._id,
    });

    return res.status(201).json({ payment: obj, message: "Payment recorded successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to record payment" });
  }
});

// POST /api/payments/razorpay/order — create a Razorpay Test/Live order for an existing StitchCraft order
router.post("/razorpay/order", requireAuth, async (req, res) => {
  try {
    const user = req.user;
    if (user.role === "tailor" || user.role === "admin") {
      return res.status(403).json({ message: "Only customers can initiate online payments" });
    }

    const rzpConfig = getRazorpayConfig();
    if (!rzpConfig) {
      return res.status(500).json({ message: "Razorpay keys are not configured on the server" });
    }

    await connectDB();
    const { orderId, amount } = req.body;
    if (!orderId) {
      return res.status(400).json({ message: "Order is required" });
    }

    const numAmount = Number(amount);
    if (!numAmount || isNaN(numAmount) || numAmount < 1) {
      return res.status(400).json({ message: "Minimum online payment amount is ₹1" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    if (String(order.customerId) !== String(user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const totalPaid = await getTotalPaid(orderId);
    const orderTotal = order.totalAmount || 0;
    if (orderTotal > 0) {
      const remaining = Math.max(0, orderTotal - totalPaid);
      if (numAmount > remaining) {
        return res.status(400).json({
          message: `Amount (₹${numAmount.toLocaleString()}) exceeds the remaining balance (₹${remaining.toLocaleString()}).`,
        });
      }
    }

    const amountInPaise = Math.round(numAmount * 100);
    const razorpayOrder = await rzpConfig.client.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `sc_${String(order._id).slice(-12)}_${Date.now().toString().slice(-6)}`,
      notes: {
        orderId: String(order._id),
        customerId: String(user._id),
      },
    });

    return res.status(201).json({
      razorpayOrder,
      keyId: rzpConfig.keyId,
      amount: numAmount,
    });
  } catch (err) {
    return res.status(500).json({
      message: err?.error?.description || err.message || "Failed to initialize Razorpay order",
    });
  }
});

// POST /api/payments/razorpay/verify — verify Razorpay signature and record payment
router.post("/razorpay/verify", requireAuth, async (req, res) => {
  try {
    const user = req.user;
    if (user.role === "tailor" || user.role === "admin") {
      return res.status(403).json({ message: "Only customers can verify payments" });
    }

    const rzpConfig = getRazorpayConfig();
    if (!rzpConfig) {
      return res.status(500).json({ message: "Razorpay keys are not configured on the server" });
    }

    const {
      orderId,
      amount,
      note,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: "Missing Razorpay payment verification parameters" });
    }

    const expectedSignature = crypto
      .createHmac("sha256", rzpConfig.keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuf = Buffer.from(String(razorpay_signature), "utf8");
    const expectedBuf = Buffer.from(expectedSignature, "utf8");
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return res.status(400).json({ message: "Invalid Razorpay payment signature" });
    }

    await connectDB();

    // Idempotency guard so duplicate callbacks never double-record
    const existing = await Payment.findOne({ razorpayPaymentId: razorpay_payment_id })
      .populate("customerId", "name email phone")
      .populate({
        path: "orderId",
        select: "totalAmount orderStatus bookingId",
        populate: {
          path: "bookingId",
          select: "garmentType fabricId",
          populate: { path: "fabricId", select: "name" },
        },
      });
    if (existing) {
      return res.json({ payment: existing, message: "Payment already verified" });
    }

    const numAmount = Number(amount);
    if (!numAmount || isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({ message: "Amount must be greater than zero" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    if (String(order.customerId) !== String(user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const totalPaid = await getTotalPaid(orderId);
    const orderTotal = order.totalAmount || 0;
    if (orderTotal > 0) {
      const remaining = Math.max(0, orderTotal - totalPaid);
      if (numAmount > remaining) {
        return res.status(400).json({
          message: `Amount (₹${numAmount.toLocaleString()}) exceeds the remaining balance (₹${remaining.toLocaleString()}).`,
        });
      }
    }

    const finalNote = note && String(note).trim()
      ? `${String(note).trim()} (Razorpay ID: ${razorpay_payment_id})`
      : `Razorpay Payment ID: ${razorpay_payment_id}`;

    const payment = await Payment.create({
      customerId: user._id,
      orderId,
      amount: numAmount,
      paymentMethod: "Razorpay",
      paymentStatus: "Successful",
      paymentDate: new Date(),
      note: finalNote,
      gateway: "razorpay",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    const populated = await Payment.findById(payment._id)
      .populate("customerId", "name email phone")
      .populate({
        path: "orderId",
        select: "totalAmount orderStatus bookingId",
        populate: {
          path: "bookingId",
          select: "garmentType fabricId",
          populate: { path: "fabricId", select: "name" },
        },
      });

    const newTotalPaid = totalPaid + numAmount;
    const obj = populated.toObject();
    obj.paidAmount = newTotalPaid;
    obj.remainingAmount = Math.max(0, orderTotal - newTotalPaid);

    await createNotification({
      userId: user._id,
      title: "Razorpay Payment Successful",
      message: `Your Razorpay payment of ₹${numAmount.toLocaleString()} for Order #${orderId.toString().slice(-6).toUpperCase()} was verified successfully.`,
      type: "Payment",
      relatedId: payment._id,
    });

    await notifyTailors({
      title: "New Razorpay Payment Received",
      message: `${user.name} completed a Razorpay payment of ₹${numAmount.toLocaleString()} for Order #${orderId.toString().slice(-6).toUpperCase()}.`,
      type: "Payment",
      relatedId: payment._id,
    });

    return res.status(201).json({
      payment: obj,
      message: "Razorpay payment verified and recorded successfully",
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to verify Razorpay payment" });
  }
});

// GET /api/payments/:id
router.get("/:id", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const payment = await Payment.findById(req.params.id)
      .populate("customerId", "name email phone")
      .populate({
        path: "orderId",
        select: "totalAmount orderStatus bookingId deliveryDate",
        populate: {
          path: "bookingId",
          select: "garmentType fabricId",
          populate: { path: "fabricId", select: "name category color" },
        },
      });

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    if (req.user.role !== "tailor" && String(payment.customerId._id || payment.customerId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const orderId = payment.orderId?._id || payment.orderId;
    const totalPaid = await getTotalPaid(orderId);
    const totalAmount = payment.orderId?.totalAmount || 0;

    const obj = payment.toObject();
    obj.paidAmount = totalPaid;
    obj.remainingAmount = Math.max(0, totalAmount - totalPaid);

    return res.json({ payment: obj });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch payment" });
  }
});

// PUT /api/payments/:id
router.put("/:id", requireAuth, async (req, res) => {
  try {
    if (req.user.role !== "tailor") {
      return res.status(403).json({ message: "Only tailor can update payments" });
    }

    await connectDB();
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    const { paymentStatus } = req.body;
    if (!paymentStatus) {
      return res.status(400).json({ message: "paymentStatus is required" });
    }
    if (!PAYMENT_STATUSES.includes(paymentStatus)) {
      return res.status(400).json({ message: "Invalid payment status" });
    }

    payment.paymentStatus = paymentStatus;
    await payment.save();

    const updated = await Payment.findById(payment._id)
      .populate("customerId", "name email phone")
      .populate({
        path: "orderId",
        select: "totalAmount orderStatus bookingId deliveryDate",
        populate: {
          path: "bookingId",
          select: "garmentType fabricId",
          populate: { path: "fabricId", select: "name category color" },
        },
      });

    return res.json({ payment: updated, message: "Payment updated successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to update payment" });
  }
});

export default router;
