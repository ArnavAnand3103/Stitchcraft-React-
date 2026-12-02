import mongoose from "mongoose";
import "./User.js";
import "./Customer.js";
import "./Fabric.js";

const fabricSelectionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
    },
    tailorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    fabricId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Fabric",
      required: [true, "Fabric is required"],
    },
    quantity: {
      type: Number,
      required: [true, "Quantity in meters is required"],
      min: [0.1, "Quantity must be at least 0.1 meters"],
    },
    selectedColor: {
      type: String,
      trim: true,
      default: "",
    },
    selectedColors: {
      type: [String],
      default: [],
    },
    pricePerMeter: {
      type: Number,
      required: [true, "Price per meter is required"],
      min: [0, "Price per meter cannot be negative"],
    },
    totalPrice: {
      type: Number,
      required: [true, "Total price is required"],
      min: [0, "Total price cannot be negative"],
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

fabricSelectionSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

export default mongoose.models.FabricSelection || mongoose.model("FabricSelection", fabricSelectionSchema);
