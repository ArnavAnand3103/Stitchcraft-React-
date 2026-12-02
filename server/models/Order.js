import mongoose from "mongoose";

export const ORDER_STATUSES = [
  "Order Placed",
  "Accepted",
  "Trial Completed",
  "Stitching In Progress",
  "Ready for Delivery",
  "Completed",
  "Cancelled",
];

const orderSchema = new mongoose.Schema(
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
      unique: true, // one order per booking
    },
    trialId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Trial",
      default: null,
    },
    orderStatus: {
      type: String,
      enum: {
        values: ORDER_STATUSES,
        message: "Invalid order status",
      },
      default: "Order Placed",
    },
    deliveryDate: {
      type: Date,
      default: null,
    },
    totalAmount: {
      type: Number,
      default: 0,
      min: [0, "Total amount cannot be negative"],
    },
  },
  { timestamps: true }
);

orderSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

export default mongoose.models.Order || mongoose.model("Order", orderSchema);
