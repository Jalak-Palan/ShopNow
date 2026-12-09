import mongoose, { Schema, Model } from "mongoose";
import type { ICartItem } from "./cart";

export interface IOrder {
  ownerKey: string;
  userId?: string | null;
  items: ICartItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED";
  createdAt?: Date;
  updatedAt?: Date;
}

const OrderItemSchema = new Schema<ICartItem>(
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

const OrderSchema = new Schema<IOrder>(
  {
    ownerKey: { type: String, required: true, index: true },
    userId: { type: String, default: null, index: true },
    items: { type: [OrderItemSchema], required: true },
    subtotal: { type: Number, required: true, min: 0 },
    shipping: { type: Number, required: true, min: 0 },
    tax: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"],
      default: "CONFIRMED",
    },
  },
  { timestamps: true }
);

export const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);

export default Order;
