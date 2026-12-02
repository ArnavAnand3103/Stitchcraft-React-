import express from "express";
import connectDB from "../lib/db.js";
import Trial from "../models/Trial.js";
import Booking from "../models/Booking.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import "../models/Fabric.js";
import { requireAuth, getAuthUser } from "../middleware/auth.js";
import createNotification, { notifyTailors } from "../lib/createNotification.js";

const router = express.Router();

const POPULATE_OPTS = [
  { path: "customerId", select: "name email phone" },
  {
    path: "bookingId",
    select: "garmentType status fabricId deliveryDate",
    populate: { path: "fabricId", select: "name" },
  },
];

async function getTrialById(id) {
  return Trial.findById(id).populate(POPULATE_OPTS);
}

// GET /api/trials
router.get("/", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const user = req.user;
    let trials;

    if (user.role === "tailor") {
      trials = await Trial.find()
        .populate("customerId", "name email phone")
        .populate({
          path: "bookingId",
          select: "garmentType status fabricId deliveryDate",
          populate: { path: "fabricId", select: "name" },
        })
        .sort({ createdAt: -1 });
    } else {
      trials = await Trial.find({ customerId: user._id })
        .populate({
          path: "bookingId",
          select: "garmentType status fabricId deliveryDate",
          populate: { path: "fabricId", select: "name" },
        })
        .sort({ createdAt: -1 });
    }

    return res.json({ trials });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch trials" });
  }
});

// POST /api/trials
router.post("/", requireAuth, async (req, res) => {
  try {
    const user = req.user;
    if (user.role === "tailor" || user.role === "admin") {
      return res.status(403).json({ message: "Only customers can request trials" });
    }

    await connectDB();
    const { bookingId, requestedDate, requestedTime, instructions } = req.body;

    if (!bookingId) {
      return res.status(400).json({ message: "Please select a booking" });
    }
    if (!requestedDate) {
      return res.status(400).json({ message: "Requested trial date is required" });
    }
    if (!requestedTime) {
      return res.status(400).json({ message: "Requested trial time is required" });
    }

    const booking = await Booking.findOne({ _id: bookingId, customerId: user._id });
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    if (!["Accepted", "In Progress"].includes(booking.status)) {
      return res.status(400).json({
        message: "Trials can only be requested for Accepted or In Progress bookings",
      });
    }

    const trialDate = new Date(requestedDate);
    if (isNaN(trialDate.getTime())) {
      return res.status(400).json({ message: "Invalid trial date" });
    }

    const trial = await Trial.create({
      customerId: user._id,
      bookingId,
      tailorId: booking.tailorId || null,
      requestedDate: trialDate,
      requestedTime,
      instructions: instructions || "",
      status: "Pending",
    });

    // Link this trial to any existing order for the same booking so Tailor Order Management stays synced
    await Order.updateMany(
      { bookingId: booking._id, trialId: null },
      { $set: { trialId: trial._id } }
    );

    const populated = await getTrialById(trial._id);

    // Notify customer
    await createNotification({
      userId: user._id,
      title: "Trial Request Submitted",
      message: "Your fitting trial request has been submitted. The tailor will confirm your trial soon.",
      type: "Trial",
      relatedId: trial._id,
    });

    // Notify approved tailors
    await notifyTailors({
      title: "New Trial Request",
      message: `${user.name} requested a fitting trial for booking #${bookingId.toString().slice(-6).toUpperCase()}.`,
      type: "Trial",
      relatedId: trial._id,
    });

    return res.status(201).json({ trial: populated, message: "Trial requested successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to create trial" });
  }
});

// GET /api/trials/:id
router.get("/:id", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const trial = await getTrialById(req.params.id);
    if (!trial) {
      return res.status(404).json({ message: "Trial not found" });
    }

    if (req.user.role !== "tailor" && String(trial.customerId._id) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    return res.json({ trial });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch trial" });
  }
});

// PUT /api/trials/:id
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

    const trial = await Trial.findById(req.params.id);
    if (!trial) {
      return res.status(404).json({ message: "Trial not found" });
    }

    const body = req.body;

    if (user.role === "tailor") {
      if (!trial.tailorId) {
        trial.tailorId = user._id;
      }
      const { status, confirmedDate, confirmedTime } = body;
      if (status) trial.status = status;
      if (confirmedDate !== undefined) trial.confirmedDate = confirmedDate ? new Date(confirmedDate) : null;
      if (confirmedTime !== undefined) trial.confirmedTime = confirmedTime || "";
    } else {
      if (String(trial.customerId) !== String(user._id)) {
        return res.status(403).json({ message: "Forbidden" });
      }
      if (body.status !== "Cancelled") {
        return res.status(403).json({ message: "You can only cancel your trial request" });
      }
      if (trial.status !== "Pending") {
        return res.status(400).json({ message: "Only pending trials can be cancelled" });
      }
      trial.status = "Cancelled";
    }

    await trial.save();
    const updated = await getTrialById(req.params.id);

    // Notifications
    if (user.role === "tailor" && body.status) {
      const isConfirmed = body.status === "Confirmed";
      const message = isConfirmed
        ? `Your fitting trial is confirmed for ${
            trial.confirmedDate ? new Date(trial.confirmedDate).toLocaleDateString() : ""
          } at ${trial.confirmedTime || ""}.`
        : `Your fitting trial status has been updated to: ${body.status}.`;

      await createNotification({
        userId: trial.customerId,
        title: isConfirmed ? "Trial Confirmed" : "Trial Status Updated",
        message,
        type: "Trial",
        relatedId: trial._id,
      });
    } else if (user.role !== "tailor" && body.status === "Cancelled") {
      await notifyTailors({
        title: "Trial Request Cancelled",
        message: `${user.name} cancelled their fitting trial request.`,
        type: "Trial",
        relatedId: trial._id,
      });
    }

    return res.json({ trial: updated, message: "Trial updated successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to update trial" });
  }
});

// DELETE /api/trials/:id
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    if (req.user.role !== "tailor") {
      return res.status(403).json({ message: "Only tailor can delete trials" });
    }

    await connectDB();
    const existing = await Trial.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: "Trial not found" });
    }
    await Trial.findByIdAndDelete(req.params.id);

    return res.json({ message: "Trial deleted successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to delete trial" });
  }
});

export default router;
