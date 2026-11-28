import mongoose from "mongoose";

export const FABRIC_CATEGORIES = [
  "Cotton",
  "Silk",
  "Linen",
  "Denim",
  "Polyester",
  "Other",
];

const fabricSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Fabric name is required"],
      trim: true,
      minlength: [2, "Fabric name must be at least 2 characters"],
      maxlength: [100, "Fabric name cannot exceed 100 characters"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: FABRIC_CATEGORIES,
        message: "Category must be one of: Cotton, Silk, Linen, Denim, Polyester, Other",
      },
      trim: true,
    },
    color: {
      type: String,
      required: [true, "Color is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    pricePerMeter: {
      type: Number,
      required: [true, "Price per meter is required"],
      min: [0, "Price per meter cannot be negative"],
    },
    availableQuantity: {
      type: Number,
      required: [true, "Available quantity in meters is required"],
      min: [0, "Available quantity cannot be negative"],
    },
    imageUrl: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

fabricSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

export default mongoose.models.Fabric || mongoose.model("Fabric", fabricSchema);
