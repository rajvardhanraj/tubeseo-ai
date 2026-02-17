import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  image?: string;
  provider: "credentials" | "google";
  role: "user" | "admin";
  plan: "free" | "starter" | "pro" | "agency";
  credits: {
    total: number;
    used: number;
  };
  resetOtp?: string;
  resetOtpExpires?: Date;
  razorpayCustomerId?: string;
  razorpaySubscriptionId?: string;
  planExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String },
    image: { type: String },
    provider: { type: String, enum: ["credentials", "google"], default: "credentials" },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    plan: {
      type: String,
      enum: ["free", "starter", "pro", "agency"],
      default: "free",
    },
    credits: {
      total: { type: Number, default: 3 },
      used: { type: Number, default: 0 },
    },
    resetOtp: { type: String },
    resetOtpExpires: { type: Date },
    razorpayCustomerId: { type: String },
    razorpaySubscriptionId: { type: String },
    planExpiresAt: { type: Date },
  },
  { timestamps: true }
);

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
