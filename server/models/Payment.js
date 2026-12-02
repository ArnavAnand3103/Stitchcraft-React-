import mongoose from "mongoose";

export const PAYMENT_METHODS = ["Cash", "UPI", "Card", "Razorpay"];

export const PAYMENT_STATUSES = ["Pending", "Successful", "Failed"];

const paymentSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Customer is required"],
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: [true, "Order is required"],
    },
    amount: {
      type: Number,
      required: [true, "Payment amount is required"],
      min: [0.01, "Amount must be greater than zero"],
    },
    paymentMethod: {
      type: String,
      enum: {
        values: PAYMENT_METHODS,
        message: "Invalid payment method",
      },
      required: [true, "Payment method is required"],
    },
    paymentStatus: {
      type: String,
      enum: {
        values: PAYMENT_STATUSES,
        message: "Invalid payment status",
      },
      default: "Pending",
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
    // Optional note for demo/reference (never store real card/UPI credentials)
    note: {
      type: String,
      trim: true,
      default: "",
    },
    gateway: {
      type: String,
      trim: true,
      default: "",
    },
    razorpayOrderId: {
      type: String,
      trim: true,
      default: "",
    },
    razorpayPaymentId: {
      type: String,
      trim: true,
      default: "",
    },
    razorpaySignature: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

paymentSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

export default mongoose.models.Payment || mongoose.model("Payment", paymentSchema);
