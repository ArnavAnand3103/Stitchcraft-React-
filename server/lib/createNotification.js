import connectDB from "./db.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";

export default async function createNotification({
  userId,
  title,
  message,
  type = "General",
  relatedId = null,
}) {
  try {
    await connectDB();
    await Notification.create({ userId, title, message, type, relatedId });
  } catch (err) {
    console.error("[createNotification] failed:", err?.message || err);
  }
}

export async function getAdminUserId() {
  try {
    await connectDB();
    const admin = await User.findOne({ role: "admin" }).select("_id").lean();
    return admin ? admin._id : null;
  } catch {
    return null;
  }
}
