import express from "express";
import crypto from "crypto";
import bcrypt from "bcrypt";
import connectDB from "../lib/db.js";
import { runInitialSeed } from "../lib/seed.js";
import User from "../models/User.js";
import Customer from "../models/Customer.js";
import {
  generateToken,
  cookieOptions,
  hashToken,
  isEmail,
  isPhone,
  isStrongPassword,
  getAuthUser,
} from "../middleware/auth.js";
import createNotification, { getAdminUserId } from "../lib/createNotification.js";

const router = express.Router();

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    await connectDB();
    await runInitialSeed();

    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const remember = Boolean(req.body.rememberMe);

    if (!isEmail(email) || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email }).select("+password");
    const valid = user && (await bcrypt.compare(password, user.password));
    if (!valid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (user.approvalStatus === "pending") {
      return res.status(403).json({
        code: "PENDING",
        message: "Your tailor account is awaiting admin approval.",
      });
    }
    if (user.approvalStatus === "rejected") {
      return res.status(403).json({
        code: "REJECTED",
        message: "Your tailor request was not approved. Please contact support.",
      });
    }

    const token = generateToken(user._id, user.role);
    res.cookie("token", token, cookieOptions(remember));
    return res.json({ user: user.toJSON(), token, message: "Logged in successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Login failed" });
  }
});

// POST /api/auth/signup
router.post("/signup", async (req, res) => {
  try {
    await connectDB();
    await runInitialSeed();

    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const phone = String(req.body.phone || "").trim();
    const password = String(req.body.password || "");
    const isTailor = req.body.accountType === "tailor";

    const errors = {};
    if (name.length < 2) errors.name = "Full name must be at least 2 characters";
    if (!isEmail(email)) errors.email = "Enter a valid email address";
    if (!isPhone(phone)) errors.phone = "Enter a valid phone number";
    if (!isStrongPassword(password)) errors.password = "Use 8+ characters with a letter and a number";

    if (Object.keys(errors).length) {
      return res.status(400).json({ message: Object.values(errors)[0], errors });
    }

    if (await User.exists({ email })) {
      return res.status(409).json({
        message: "An account with this email already exists",
        errors: { email: "This email is already registered" },
      });
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      phone,
      password: hashed,
      role: isTailor ? "tailor" : "customer",
      approvalStatus: isTailor ? "pending" : "approved",
    });

    if (isTailor) {
      const adminId = await getAdminUserId();
      if (adminId) {
        await createNotification({
          userId: adminId,
          title: "New Tailor Registration",
          message: `${name} (${email}) registered as a tailor and is awaiting your approval.`,
          type: "General",
          relatedId: user._id,
        });
      }
      return res.status(201).json({
        pending: true,
        message: "Tailor request submitted. You can sign in once an admin approves your account.",
      });
    }

    // Auto-sync customer to Customer directory
    try {
      await Customer.findOneAndUpdate(
        { email },
        { name, email, phone, status: "active" },
        { upsert: true, new: true }
      );
    } catch (syncErr) {
      console.error("[Sync] Error auto-syncing customer:", syncErr.message);
    }

    const token = generateToken(user._id, user.role);
    res.cookie("token", token, cookieOptions(true));
    return res.status(201).json({ user: user.toJSON(), token, message: "Account created successfully" });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }
    return res.status(500).json({ message: err.message || "Something went wrong" });
  }
});

// POST /api/auth/logout
router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  return res.json({ message: "Logged out" });
});

// GET /api/auth/me
router.get("/me", async (req, res) => {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    return res.json({ user: user.toJSON() });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to retrieve user" });
  }
});

// POST /api/auth/forgot-password
router.post("/forgot-password", async (req, res) => {
  try {
    await connectDB();
    const email = String(req.body.email || "").trim().toLowerCase();

    if (!isEmail(email)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }

    const user = await User.findOne({ email });
    if (user && user.approvalStatus !== "rejected") {
      const token = crypto.randomBytes(32).toString("hex");
      user.resetPasswordToken = hashToken(token);
      user.resetPasswordExpires = new Date(
        Date.now() + Number(process.env.RESET_TOKEN_EXPIRES_MINUTES || 15) * 60 * 1000
      );
      await user.save({ validateBeforeSave: false });

      console.log(`[DEV] Password reset link for ${email}: /reset-password/${token}`);
    }

    return res.json({ message: "If an account exists for that email, a reset link has been sent." });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to process request" });
  }
});

// POST /api/auth/reset-password
router.post("/reset-password", async (req, res) => {
  try {
    await connectDB();
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ message: "Token and password are required" });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({
        message: "Password must be at least 8 characters with letters and numbers",
      });
    }

    const hashed = hashToken(token);
    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: Date.now() },
    }).select("+password +resetPasswordToken +resetPasswordExpires");

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired reset token" });
    }

    user.password = await bcrypt.hash(password, 12);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.json({ message: "Password reset successfully. You can now log in." });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Reset failed" });
  }
});

export default router;
