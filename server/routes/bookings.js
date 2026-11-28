import express from "express";
import connectDB from "../lib/db.js";
import Booking, { BOOKING_STATUSES } from "../models/Booking.js";
import Customer from "../models/Customer.js";
import User from "../models/User.js";
import "../models/Fabric.js";
import "../models/Measurement.js";
import { requireAuth, getAuthUser } from "../middleware/auth.js";
import createNotification, { getAdminUserId } from "../lib/createNotification.js";

const router = express.Router();

const CUSTOMER_CANCELLABLE = ["Pending"];
const ADMIN_ONLY_STATUSES = ["Accepted", "In Progress", "Completed"];

async function getBooking(id) {
  return Booking.findById(id)
    .populate("customerId", "name email phone")
    .populate("measurementId", "garmentType chest waist hip shoulder neck sleeveLength")
    .populate("fabricId", "name category color pricePerMeter");
}

// GET /api/bookings
router.get("/", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const user = req.user;
    let bookings;

    if (user.role === "admin") {
      bookings = await Booking.find()
        .populate("customerId", "name email phone")
        .populate("measurementId", "garmentType chest waist")
        .populate("fabricId", "name category color pricePerMeter")
        .sort({ createdAt: -1 });
    } else {
      bookings = await Booking.find({ customerId: user._id })
        .populate("measurementId", "garmentType chest waist")
        .populate("fabricId", "name category color pricePerMeter")
        .sort({ createdAt: -1 });
    }

    return res.json({ bookings });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch bookings" });
  }
});

// POST /api/bookings
router.post("/", requireAuth, async (req, res) => {
  try {
    const user = req.user;
    if (user.role === "admin") {
      return res.status(403).json({ message: "Admins cannot create bookings" });
    }

    await connectDB();
    const body = req.body;
    const { garmentType, measurementId, fabricId, deliveryDate, instructions } = body;

    if (!garmentType) {
      return res.status(400).json({ message: "Garment type is required" });
    }
    if (!deliveryDate) {
      return res.status(400).json({ message: "Delivery date is required" });
    }

    const dDate = new Date(deliveryDate);
    if (isNaN(dDate.getTime())) {
      return res.status(400).json({ message: "Invalid delivery date" });
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (dDate < today) {
      return res.status(400).json({ message: "Delivery date cannot be in the past" });
    }

    const bookingData = {
      customerId: user._id,
      garmentType,
      measurementId: measurementId || null,
      fabricId: fabricId || null,
      deliveryDate: dDate,
      instructions: instructions || "",
      status: "Pending",
    };

    const booking = await Booking.create(bookingData);

    try {
      await Customer.findOneAndUpdate(
        { email: user.email },
        { name: user.name, email: user.email, phone: user.phone, status: "active" },
        { upsert: true, new: true }
      );
    } catch {
      // ignore
    }

    const populated = await getBooking(booking._id);

    // Notify customer
    await createNotification({
      userId: user._id,
      title: "Booking Received",
      message: `Your booking for a ${garmentType} has been submitted. Status: Pending.`,
      type: "Booking",
      relatedId: booking._id,
    });

    // Notify admin
    const adminId = await getAdminUserId();
    if (adminId) {
      await createNotification({
        userId: adminId,
        title: "New Booking Request",
        message: `${user.name} submitted a new ${garmentType} booking.`,
        type: "Booking",
        relatedId: booking._id,
      });
    }

    return res.status(201).json({ booking: populated, message: "Booking created successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to create booking" });
  }
});

// GET /api/bookings/:id
router.get("/:id", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const booking = await getBooking(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (req.user.role !== "admin" && String(booking.customerId._id) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    return res.json({ booking });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch booking" });
  }
});

// PUT /api/bookings/:id
router.put("/:id", async (req, res) => {
  try {
    await connectDB();
    const authUser = await getAuthUser(req);
    if (!authUser) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const user = await User.findById(authUser._id);
    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const { status, deliveryDate, instructions } = req.body;

    if (user.role === "admin") {
      if (status) {
        if (!BOOKING_STATUSES.includes(status)) {
          return res.status(400).json({ message: "Invalid status value" });
        }
        booking.status = status;
      }
      if (deliveryDate) {
        const d = new Date(deliveryDate);
        if (isNaN(d.getTime())) {
          return res.status(400).json({ message: "Invalid delivery date" });
        }
        booking.deliveryDate = d;
      }
      if (instructions !== undefined) {
        booking.instructions = instructions;
      }
    } else {
      if (String(booking.customerId) !== String(user._id)) {
        return res.status(403).json({ message: "Forbidden" });
      }
      if (status !== "Cancelled") {
        return res.status(403).json({ message: "Customers can only cancel their bookings" });
      }
      if (!CUSTOMER_CANCELLABLE.includes(booking.status)) {
        return res.status(400).json({ message: `Cannot cancel a booking with status: ${booking.status}` });
      }
      booking.status = "Cancelled";
    }

    await booking.save();
    const updated = await getBooking(req.params.id);

    // Notifications
    if (user.role === "admin" && status) {
      await createNotification({
        userId: booking.customerId,
        title: "Booking Status Updated",
        message: `Your booking for a ${booking.garmentType} is now ${status}.`,
        type: "Booking",
        relatedId: booking._id,
      });
    } else if (user.role !== "admin" && status === "Cancelled") {
      const adminId = await getAdminUserId();
      if (adminId) {
        await createNotification({
          userId: adminId,
          title: "Booking Cancelled",
          message: `${user.name} cancelled their booking for ${booking.garmentType}.`,
          type: "Booking",
          relatedId: booking._id,
        });
      }
    }

    return res.json({ booking: updated, message: "Booking updated successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to update booking" });
  }
});

// DELETE /api/bookings/:id
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can delete bookings" });
    }

    await connectDB();
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    return res.json({ message: "Booking deleted successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to delete booking" });
  }
});

export default router;
