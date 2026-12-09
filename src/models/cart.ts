import mongoose, { Schema, Model } from "mongoose";

export interface ICartItem {
  id: string | number;
  title: string;
  price: number;
  thumbnail: string;
  category: string;
  quantity: number;
}

export interface ICart {
  ownerKey: string;
  userId?: string | null;
  items: ICartItem[];
  createdAt?: Date;
  updatedAt?: Date;
}

const CartItemSchema = new Schema<ICartItem>(
  {
    id: { type: Schema.Types.Mixed, required: true },
    title: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    thumbnail: { type: String, default: "" },
    category: { type: String, default: "General" },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const CartSchema = new Schema<ICart>(
  {
    ownerKey: { type: String, required: true, unique: true, index: true },
    userId: { type: String, default: null, index: true },
    items: { type: [CartItemSchema], default: [] },
  },
  { timestamps: true }
);

export const Cart: Model<ICart> =
  mongoose.models.Cart || mongoose.model<ICart>("Cart", CartSchema);

export default Cart;
