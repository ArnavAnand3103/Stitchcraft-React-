import crypto from "crypto";
import jwt from "jsonwebtoken";
import connectDB from "../lib/db.js";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretstitchcraftkey_change_in_production_min_32_chars";
const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

export const generateToken = (userId, role = "customer") => {
  let raw = process.env.JWT_EXPIRES_IN;
  if (typeof raw === "string") {
    raw = raw.replace(/['"]/g, "").trim();
  }
  const isValid = typeof raw === "string" && /^(\d+([smhdwy]?))$/i.test(raw);
  const expiresIn = isValid ? raw : "7d";

  return jwt.sign({ id: userId, role }, JWT_SECRET, {
    expiresIn,
  });
};

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
};

export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const cookieOptions = (remember = true) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/",
  ...(remember ? { maxAge: THIRTY_DAYS } : {}),
});

export async function getAuthUser(req) {
  await connectDB();
  let token = req.cookies?.token;

  if (!token && req.headers?.authorization) {
    const parts = req.headers.authorization.split(" ");
    if (parts.length === 2 && parts[0] === "Bearer") {
      token = parts[1];
    }
  }

  if (!token) return null;

  const decoded = verifyToken(token);
  if (!decoded || !decoded.id) return null;

  const user = await User.findById(decoded.id);
  if (!user || user.approvalStatus !== "approved") return null;

  return user;
}

export async function requireAuth(req, res, next) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(500).json({ message: err.message || "Authentication error" });
  }
}

export async function requireAdmin(req, res, next) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    if (user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(500).json({ message: err.message || "Authorization error" });
  }
}

export async function requireTailor(req, res, next) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    if (user.role !== "tailor") {
      return res.status(403).json({ message: "Forbidden" });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(500).json({ message: err.message || "Authorization error" });
  }
}

export async function requireTailorOrAdmin(req, res, next) {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    if (user.role !== "tailor" && user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden" });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(500).json({ message: err.message || "Authorization error" });
  }
}

export const isEmail = (val) => /^\S+@\S+\.\S+$/.test(String(val).trim());
export const isPhone = (val) => /^[\d\s+\-().]{7,20}$/.test(String(val).trim());
export const isStrongPassword = (val) => {
  const s = String(val || "");
  return s.length >= 8 && /[A-Za-z]/.test(s) && /\d/.test(s);
};
