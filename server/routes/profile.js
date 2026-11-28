import express from "express";
import bcrypt from "bcrypt";
import connectDB from "../lib/db.js";
import User from "../models/User.js";
import { requireAuth, isPhone, isStrongPassword } from "../middleware/auth.js";

const router = express.Router();

// GET /api/profile
router.get("/", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const fresh = await User.findById(req.user._id).lean();
    if (!fresh) return res.status(404).json({ message: "User not found" });

    const { password, resetPasswordToken, resetPasswordExpires, __v, ...profile } = fresh;
    return res.json({ user: profile });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to retrieve profile" });
  }
});

// PUT /api/profile
router.put("/", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const { name, phone, address } = req.body;

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ message: "Name must be at least 2 characters" });
    }
    if (!phone || !isPhone(phone)) {
      return res.status(400).json({ message: "Please enter a valid phone number" });
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      {
        name: String(name).trim(),
        phone: String(phone).trim(),
        address: address ? String(address).trim() : "",
      },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) return res.status(404).json({ message: "User not found" });

    const { password: _p, resetPasswordToken: _r, resetPasswordExpires: _e, __v: _v, ...profile } = updated;
    return res.json({ user: profile, message: "Profile updated successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to update profile" });
  }
});

// PUT /api/profile/change-password
router.put("/change-password", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: "All password fields are required" });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: "New password and confirmation do not match" });
    }
    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        message: "New password must be at least 8 characters and contain letters and numbers",
      });
    }
    if (currentPassword === newPassword) {
      return res.status(400).json({
        message: "New password must be different from the current password",
      });
    }

    const userWithPassword = await User.findById(req.user._id).select("+password");
    if (!userWithPassword) {
      return res.status(404).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(currentPassword, userWithPassword.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    userWithPassword.password = await bcrypt.hash(newPassword, 10);
    await userWithPassword.save();

    return res.json({ message: "Password changed successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to change password" });
  }
});

// GET /api/profile/settings
router.get("/settings", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const fresh = await User.findById(req.user._id).select("settings").lean();
    if (!fresh) return res.status(404).json({ message: "User not found" });

    const settings = fresh.settings || {
      emailNotifications: true,
      smsNotifications: false,
      theme: "light",
    };

    return res.json({ settings });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to fetch settings" });
  }
});

// PUT /api/profile/settings
router.put("/settings", requireAuth, async (req, res) => {
  try {
    await connectDB();
    const { emailNotifications, smsNotifications, theme } = req.body;

    const update = {};
    if (typeof emailNotifications === "boolean") {
      update["settings.emailNotifications"] = emailNotifications;
    }
    if (typeof smsNotifications === "boolean") {
      update["settings.smsNotifications"] = smsNotifications;
    }
    if (theme === "light" || theme === "dark") {
      update["settings.theme"] = theme;
    }

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: "No valid settings provided" });
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: update },
      { new: true }
    ).select("settings").lean();

    if (!updated) return res.status(404).json({ message: "User not found" });

    return res.json({
      settings: updated.settings,
      message: "Settings saved successfully",
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to save settings" });
  }
});

export default router;
