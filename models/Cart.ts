import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICartItem {
  product: mongoose.Types.ObjectId;
  quantity: number;
  variant?: {
    size?: string;
    color?: string;
  };
}

export interface ICart extends Document {
  _id: mongoose.Types.ObjectId;
  customer: mongoose.Types.ObjectId | null;
  sessionId: string;
  items: ICartItem[];
  createdAt: Date;
  updatedAt: Date;
}

const CartItemSchema = new Schema<ICartItem>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, "Quantity must be at least 1"],
      default: 1,
    },
    variant: {
      size: { type: String, default: "" },
      color: { type: String, default: "" },
    },
  },
  { _id: true }
);

const CartSchema = new Schema<ICart>(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
    },
    sessionId: {
      type: String,
      default: "",
    },
    items: [CartItemSchema],
  },
  {
    timestamps: true,
  }
);

CartSchema.index({ customer: 1 });
CartSchema.index({ sessionId: 1 });

const Cart: Model<ICart> =
  mongoose.models.Cart || mongoose.model<ICart>("Cart", CartSchema);

export default Cart;
