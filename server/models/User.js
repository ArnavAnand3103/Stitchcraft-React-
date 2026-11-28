import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, trim: true, default: "" },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["customer", "tailor", "admin"], default: "customer" },
    approvalStatus: { type: String, enum: ["approved", "pending", "rejected"], default: "approved" },
    isVerified: { type: Boolean, default: false },
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
    settings: {
      emailNotifications: { type: Boolean, default: true },
      smsNotifications:   { type: Boolean, default: false },
      theme:              { type: String, enum: ["light", "dark"], default: "light" },
    },
  },
  { timestamps: true }
);

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  delete obj.__v;
  return obj;
};

export default mongoose.models.User || mongoose.model("User", userSchema);
