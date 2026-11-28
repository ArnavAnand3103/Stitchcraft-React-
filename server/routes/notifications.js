import express from "express";
import connectDB from "../lib/db.js";
import Notification from "../models/Notification.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// GET /api/notifications/unread-count
router.get("/unread-count", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const count = await Notification.countDocuments({
      userId: req.user._id,
      isRead: false,
    });
    return res.json({ count });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch unread count" });
  }
});

// PUT /api/notifications/mark-all-read
router.put("/mark-all-read", requireAuth, async (req, res) => {
  try {
    await connectDB();
    await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );
    return res.json({ message: "All notifications marked as read" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to mark all as read" });
  }
});

// GET /api/notifications
router.get("/", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.json({ notifications });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch notifications" });
  }
});

// PUT /api/notifications/:id
router.put("/:id", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    if (String(notification.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    notification.isRead = true;
    await notification.save();
    return res.json({ notification, message: "Notification marked as read" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to mark notification as read" });
  }
});

// DELETE /api/notifications/:id
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    if (String(notification.userId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    await Notification.findByIdAndDelete(req.params.id);
    return res.json({ message: "Notification deleted" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to delete notification" });
  }
});

export default router;
