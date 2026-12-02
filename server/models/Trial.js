import mongoose from "mongoose";

export const TRIAL_STATUSES = ["Pending", "Confirmed", "Completed", "Cancelled"];

const trialSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Customer is required"],
    },
    tailorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: [true, "Booking is required"],
    },
    requestedDate: {
      type: Date,
      required: [true, "Requested trial date is required"],
    },
    requestedTime: {
      type: String,
      required: [true, "Requested trial time is required"],
      trim: true,
    },
    confirmedDate: {
      type: Date,
      default: null,
    },
    confirmedTime: {
      type: String,
      trim: true,
      default: "",
    },
    instructions: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: { values: TRIAL_STATUSES, message: "Invalid trial status" },
      default: "Pending",
    },
  },
  { timestamps: true }
);

trialSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

export default mongoose.models.Trial || mongoose.model("Trial", trialSchema);
