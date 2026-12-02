import express from "express";
import connectDB from "../lib/db.js";
import User from "../models/User.js";
import { requireAdmin } from "../middleware/auth.js";
import createNotification from "../lib/createNotification.js";

const router = express.Router();

const ALLOWED_STATUSES = ["approved", "pending", "rejected"];

// GET /api/tailors — list all tailor accounts (admin only)
router.get("/", requireAdmin, async (req, res) => {
  try {
    await connectDB();
    const search = String(req.query.search || "").trim();
    const status = String(req.query.status || "").trim().toLowerCase();

    const query = { role: "tailor" };
    if (status && ALLOWED_STATUSES.includes(status)) {
      query.approvalStatus = status;
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const [tailors, total, pending, approved, rejected] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }),
      User.countDocuments({ role: "tailor" }),
      User.countDocuments({ role: "tailor", approvalStatus: "pending" }),
      User.countDocuments({ role: "tailor", approvalStatus: "approved" }),
      User.countDocuments({ role: "tailor", approvalStatus: "rejected" }),
    ]);

    return res.json({
      tailors: tailors.map((t) => t.toJSON()),
      stats: { total, pending, approved, rejected },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch tailor accounts" });
  }
});

// PUT /api/tailors/:id/status — approve, reject, or reset a tailor account (admin only)
router.put("/:id/status", requireAdmin, async (req, res) => {
  try {
    await connectDB();
    const { approvalStatus } = req.body;

    if (!ALLOWED_STATUSES.includes(approvalStatus)) {
      return res.status(400).json({
        message: `approvalStatus must be one of: ${ALLOWED_STATUSES.join(", ")}`,
      });
    }

    const tailor = await User.findOne({ _id: req.params.id, role: "tailor" });
    if (!tailor) {
      return res.status(404).json({ message: "Tailor account not found" });
    }

    tailor.approvalStatus = approvalStatus;
    await tailor.save();

    if (approvalStatus === "approved" || approvalStatus === "rejected") {
      await createNotification({
        userId: tailor._id,
        title: approvalStatus === "approved" ? "Tailor Account Approved" : "Tailor Application Update",
        message:
          approvalStatus === "approved"
            ? "Your tailor account has been approved by the administrator. You now have full access to the StitchCraft Atelier workspace."
            : "Your tailor account request was not approved by the administrator.",
        type: "General",
        relatedId: tailor._id,
      });
    }

    return res.json({
      tailor: tailor.toJSON(),
      message: `Tailor account ${approvalStatus}`,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to update tailor status" });
  }
});

// DELETE /api/tailors/:id — remove a tailor account (admin only)
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    await connectDB();
    const tailor = await User.findOneAndDelete({ _id: req.params.id, role: "tailor" });
    if (!tailor) {
      return res.status(404).json({ message: "Tailor account not found" });
    }
    return res.json({ message: "Tailor account deleted successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to delete tailor account" });
  }
});

export default router;
