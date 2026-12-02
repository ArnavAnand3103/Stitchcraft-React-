import mongoose from "mongoose";

export const BOOKING_STATUSES = ["Pending", "Accepted", "In Progress", "Completed", "Cancelled"];

export const BOOKING_GARMENT_TYPES = [
  "Shirt",
  "T-Shirt",
  "Trouser",
  "Jeans",
  "Kurta",
  "Suit",
  "Other",
];

const bookingSchema = new mongoose.Schema(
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
    garmentType: {
      type: String,
      required: [true, "Garment type is required"],
      enum: {
        values: BOOKING_GARMENT_TYPES,
        message: "Invalid garment type",
      },
      trim: true,
    },
    measurementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Measurement",
      default: null,
    },
    fabricId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Fabric",
      default: null,
    },
    deliveryDate: {
      type: Date,
      required: [true, "Delivery date is required"],
    },
    instructions: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: {
        values: BOOKING_STATUSES,
        message: "Invalid status",
      },
      default: "Pending",
    },
  },
  { timestamps: true }
);

bookingSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

export default mongoose.models.Booking || mongoose.model("Booking", bookingSchema);
