import mongoose, { Schema, Document, Model } from "mongoose";

export interface IOtpToken extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  otpHash: string;
  expiresAt: Date;
  attempts: number;
  maxAttempts: number;
  purpose: "login" | "register";
  createdAt: Date;
}

const OtpTokenSchema = new Schema<IOtpToken>(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
    },
    otpHash: {
      type: String,
      required: [true, "OTP hash is required"],
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    maxAttempts: {
      type: Number,
      default: 5,
    },
    purpose: {
      type: String,
      enum: ["login", "register"],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// TTL index — MongoDB will automatically delete expired documents
OtpTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
OtpTokenSchema.index({ email: 1 });

const OtpToken: Model<IOtpToken> =
  mongoose.models.OtpToken || mongoose.model<IOtpToken>("OtpToken", OtpTokenSchema);

export default OtpToken;
