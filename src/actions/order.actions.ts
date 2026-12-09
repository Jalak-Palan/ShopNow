"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/db";
import { getServerSession, requireAdminOrThrow } from "@/lib/auth/session";
import {
  isValidTransition,
  requiresReason,
  restoresStock,
  type OrderStatus,
} from "@/lib/order-status";
import { orderReasonSchema } from "@/lib/schemas";
import Order from "@/models/order";
import Product from "@/models/product";
import RevenueEntry from "@/models/revenue";

async function restoreOrderStock(
  items: { productId: string; quantity: number }[]
) {
  for (const item of items) {
    if (mongoose.Types.ObjectId.isValid(item.productId)) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity },
      });
    }
  }
}

export async function cancelOrderByUserAction(
  orderId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession();
  if (!session) {
    return { success: false, error: "Unauthorized." };
  }

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return { success: false, error: "Invalid order ID." };
  }

  const parsedReason = orderReasonSchema.safeParse({ reason });
  if (!parsedReason.success) {
    return {
      success: false,
      error: parsedReason.error.issues[0]?.message || "Reason is required.",
    };
  }

  await connectToDatabase();
  const order = await Order.findOne({ _id: orderId, userId: session.userId });
  if (!order) {
    return { success: false, error: "Order not found." };
  }

  const check = isValidTransition(order.status, "CANCELLED", "USER", order.deliveredAt);
  if (!check.valid) {
    return { success: false, error: check.error };
  }

  const updated = await Order.findOneAndUpdate(
    { _id: orderId, userId: session.userId, status: order.status },
    {
      $set: { status: "CANCELLED" },
      $push: {
        statusHistory: {
          status: "CANCELLED",
          changedBy: session.userId,
          changedByName: session.name,
          role: "USER",
          reason: parsedReason.data.reason,
          changedAt: new Date(),
        },
      },
    },
    { new: true }
  );

  if (!updated) {
    return { success: false, error: "Order status changed concurrently. Please refresh." };
  }

  await restoreOrderStock(updated.items);

  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/products");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);

  return { success: true };
}

export async function requestReturnByUserAction(
  orderId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession();
  if (!session) {
    return { success: false, error: "Unauthorized." };
  }

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return { success: false, error: "Invalid order ID." };
  }

  const parsedReason = orderReasonSchema.safeParse({ reason });
  if (!parsedReason.success) {
    return {
      success: false,
      error: parsedReason.error.issues[0]?.message || "Reason is required.",
    };
  }

  await connectToDatabase();
  const order = await Order.findOne({ _id: orderId, userId: session.userId });
  if (!order) {
    return { success: false, error: "Order not found." };
  }

  const check = isValidTransition(
    order.status,
    "RETURN_REQUESTED",
    "USER",
    order.deliveredAt
  );
  if (!check.valid) {
    return { success: false, error: check.error };
  }

  const updated = await Order.findOneAndUpdate(
    { _id: orderId, userId: session.userId, status: "DELIVERED" },
    {
      $set: { status: "RETURN_REQUESTED" },
      $push: {
        statusHistory: {
          status: "RETURN_REQUESTED",
          changedBy: session.userId,
          changedByName: session.name,
          role: "USER",
          reason: parsedReason.data.reason,
          changedAt: new Date(),
        },
      },
    },
    { new: true }
  );

  if (!updated) {
    return { success: false, error: "Order status changed concurrently. Please refresh." };
  }

  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);

  return { success: true };
}

export async function updateOrderStatusByAdminAction(
  orderId: string,
  nextStatus: OrderStatus,
  reason = ""
): Promise<{ success: boolean; error?: string }> {
  let admin;
  try {
    admin = await requireAdminOrThrow();
  } catch {
    return { success: false, error: "Forbidden: Admin access required." };
  }

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    return { success: false, error: "Invalid order ID." };
  }

  await connectToDatabase();
  const order = await Order.findById(orderId);
  if (!order) {
    return { success: false, error: "Order not found." };
  }

  const check = isValidTransition(order.status, nextStatus, "ADMIN", order.deliveredAt);
  if (!check.valid) {
    return { success: false, error: check.error || "Invalid status transition (409)." };
  }

  let cleanReason = reason.trim();
  if (requiresReason(nextStatus)) {
    const parsedReason = orderReasonSchema.safeParse({ reason: cleanReason });
    if (!parsedReason.success) {
      return {
        success: false,
        error: parsedReason.error.issues[0]?.message || "A reason is required for this action.",
      };
    }
    cleanReason = parsedReason.data.reason;
  }

  const now = new Date();
  const updateSet: Record<string, unknown> = { status: nextStatus };
  if (nextStatus === "DELIVERED") {
    updateSet.deliveredAt = now;
  }

  const updated = await Order.findOneAndUpdate(
    { _id: orderId, status: order.status },
    {
      $set: updateSet,
      $push: {
        statusHistory: {
          status: nextStatus,
          changedBy: admin.userId,
          changedByName: admin.name,
          role: "ADMIN",
          reason: cleanReason || `Status updated to ${nextStatus}`,
          changedAt: now,
        },
      },
    },
    { new: true }
  );

  if (!updated) {
    return {
      success: false,
      error: "Order was updated concurrently (409). Please reload and try again.",
    };
  }

  if (restoresStock(nextStatus)) {
    await restoreOrderStock(updated.items);
  }

  if (nextStatus === "DELIVERED") {
    await RevenueEntry.create({
      orderId: updated._id,
      orderNumber: updated.orderNumber,
      type: "SALE",
      amount: updated.total,
      note: "COD order delivered",
    });
  } else if (nextStatus === "RETURNED") {
    await RevenueEntry.create({
      orderId: updated._id,
      orderNumber: updated.orderNumber,
      type: "REFUND",
      amount: -Math.abs(updated.total),
      note: cleanReason || "Return approved & refunded",
    });
  }

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/products");

  return { success: true };
}
