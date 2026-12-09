import mongoose, { Schema, Model } from "mongoose";

export interface IRevenueEntry {
  _id: mongoose.Types.ObjectId;
  orderId: mongoose.Types.ObjectId;
  orderNumber: string;
  type: "SALE" | "REFUND";
  amount: number;
  note?: string;
  createdAt: Date;
  updatedAt?: Date;
}

const RevenueEntrySchema = new Schema<IRevenueEntry>(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    orderNumber: { type: String, required: true, trim: true },
    type: { type: String, enum: ["SALE", "REFUND"], required: true, index: true },
    amount: { type: Number, required: true },
    note: { type: String, default: "" },
  },
  { timestamps: true }
);

RevenueEntrySchema.index({ createdAt: -1 });

export const RevenueEntry: Model<IRevenueEntry> =
  mongoose.models.RevenueEntry ||
  mongoose.model<IRevenueEntry>("RevenueEntry", RevenueEntrySchema);

export default RevenueEntry;
