import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBanner extends Document {
  _id: mongoose.Types.ObjectId;
  image: string;
  title: string;
  subtitle: string;
  link: string;
  isActive: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const BannerSchema = new Schema<IBanner>(
  {
    image: {
      type: String,
      required: [true, "Banner image is required"],
    },
    title: {
      type: String,
      default: "",
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    subtitle: {
      type: String,
      default: "",
      trim: true,
      maxlength: [500, "Subtitle cannot exceed 500 characters"],
    },
    link: {
      type: String,
      default: "",
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

BannerSchema.index({ isActive: 1 });
BannerSchema.index({ displayOrder: 1 });

const Banner: Model<IBanner> =
  mongoose.models.Banner || mongoose.model<IBanner>("Banner", BannerSchema);

export default Banner;
