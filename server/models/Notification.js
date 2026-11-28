import mongoose from "mongoose";

export const NOTIFICATION_TYPES = ["Booking", "Trial", "Order", "Payment", "General"];

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
    },
    type: {
      type: String,
      enum: { values: NOTIFICATION_TYPES, message: "Invalid notification type" },
      default: "General",
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    // Optional reference to a booking / trial / order / payment document
    relatedId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
  },
  { timestamps: true }
);

notificationSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

export default mongoose.models.Notification ||
  mongoose.model("Notification", notificationSchema);
