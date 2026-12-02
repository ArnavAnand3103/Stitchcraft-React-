import mongoose from "mongoose";
import "./Customer.js";

const measurementSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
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
      enum: [
        "Shirt",
        "T-Shirt",
        "Trouser",
        "Jeans",
        "Kurta",
        "Suit",
        "Dress",
        "Other",
      ],
      trim: true,
    },
    // Measurements in centimeters (cm)
    chest: { type: Number, min: [0, "Chest measurement cannot be negative"], default: null },
    waist: { type: Number, min: [0, "Waist measurement cannot be negative"], default: null },
    hip: { type: Number, min: [0, "Hip measurement cannot be negative"], default: null },
    shoulder: { type: Number, min: [0, "Shoulder measurement cannot be negative"], default: null },
    neck: { type: Number, min: [0, "Neck measurement cannot be negative"], default: null },
    sleeveLength: { type: Number, min: [0, "Sleeve length cannot be negative"], default: null },
    armLength: { type: Number, min: [0, "Arm length cannot be negative"], default: null },
    shirtLength: { type: Number, min: [0, "Shirt length cannot be negative"], default: null },
    trouserLength: { type: Number, min: [0, "Trouser length cannot be negative"], default: null },
    inseam: { type: Number, min: [0, "Inseam cannot be negative"], default: null },

    measurementDate: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

measurementSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

export default mongoose.models.Measurement || mongoose.model("Measurement", measurementSchema);
