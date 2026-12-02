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

export async function getTailorUserIds() {
  try {
    await connectDB();
    const tailors = await User.find({ role: "tailor", approvalStatus: "approved" })
      .select("_id")
      .lean();
    return tailors.map((t) => t._id);
  } catch {
    return [];
  }
}

export async function notifyTailors({ title, message, type = "General", relatedId = null }) {
  try {
    const tailorIds = await getTailorUserIds();
    await Promise.all(
      tailorIds.map((userId) =>
        createNotification({ userId, title, message, type, relatedId })
      )
    );
  } catch (err) {
    console.error("[notifyTailors] failed:", err?.message || err);
  }
}
