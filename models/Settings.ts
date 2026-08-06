import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISocialLinks {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  youtube?: string;
}

export interface ISettings extends Document {
  _id: mongoose.Types.ObjectId;
  siteName: string;
  logo: string;
  contactEmail: string;
  contactPhone: string;
  socialLinks: ISocialLinks;
  shippingFeeFlat: number;
  freeShippingThreshold: number;
  aboutText: string;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettings>(
  {
    siteName: {
      type: String,
      default: "MyStore",
      trim: true,
    },
    logo: {
      type: String,
      default: "",
    },
    contactEmail: {
      type: String,
      default: "",
      trim: true,
    },
    contactPhone: {
      type: String,
      default: "",
      trim: true,
    },
    socialLinks: {
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      twitter: { type: String, default: "" },
      youtube: { type: String, default: "" },
    },
    shippingFeeFlat: {
      type: Number,
      default: 50,
      min: 0,
    },
    freeShippingThreshold: {
      type: Number,
      default: 500,
      min: 0,
    },
    aboutText: {
      type: String,
      default: "",
    },
    currency: {
      type: String,
      default: "INR",
    },
  },
  {
    timestamps: true,
  }
);

const Settings: Model<ISettings> =
  mongoose.models.Settings || mongoose.model<ISettings>("Settings", SettingsSchema);

export default Settings;
