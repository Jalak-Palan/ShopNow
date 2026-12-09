"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/db";
import { getServerSession } from "@/lib/auth/session";
import { checkoutSchema, type CheckoutFormValues } from "@/lib/schemas";
import { calculateOrderTotals } from "@/lib/pricing";
import Cart from "@/models/cart";
import Product from "@/models/product";
import Order from "@/models/order";

export async function placeOrderAction(values: CheckoutFormValues): Promise<{
  success: boolean;
  orderId?: string;
  error?: string;
}> {
  const session = await getServerSession();
  if (!session) {
    return { success: false, error: "Please log in to place an order." };
  }

  const parsed = checkoutSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid shipping details.",
    };
  }

  const { isFallback } = await connectToDatabase();
  if (isFallback) {
    return { success: false, error: "Database is currently unavailable." };
  }

  const ownerKey = `user:${session.userId}`;
  const cart = await Cart.findOne({ ownerKey });
  if (!cart || cart.items.length === 0) {
    return { success: false, error: "Your cart is empty." };
  }

  const decremented: { productId: string; quantity: number }[] = [];

  try {
    const orderItems: {
      productId: string;
      name: string;
      price: number;
      image: string;
      variant: string;
      quantity: number;
    }[] = [];

    for (const cartItem of cart.items) {
      if (!mongoose.Types.ObjectId.isValid(cartItem.productId)) {
        throw new Error(`Invalid product in cart: ${cartItem.name}`);
      }

      const product = await Product.findOneAndUpdate(
        {
          _id: cartItem.productId,
          isActive: true,
          stock: { $gte: cartItem.quantity },
        },
        { $inc: { stock: -cartItem.quantity } },
        { new: true }
      );

      if (!product) {
        const existing = await Product.findById(cartItem.productId).lean();
        if (!existing || !existing.isActive) {
          throw new Error(`"${cartItem.name}" is no longer available.`);
        }
        throw new Error(
          `Insufficient stock for "${existing.name}" (available: ${existing.stock}).`
        );
      }

      decremented.push({
        productId: String(product._id),
        quantity: cartItem.quantity,
      });

      orderItems.push({
        productId: String(product._id),
        name: product.name,
        price: product.price,
        image: product.images[0] || "",
        variant: cartItem.variant || "Standard",
        quantity: cartItem.quantity,
      });
    }

    const { subtotal, shippingFee, tax, total } = calculateOrderTotals(orderItems);
    const now = new Date();
    const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}${String(now.getDate()).padStart(2, "0")}`;
    const randPart = Math.random().toString(36).substring(2, 6).toUpperCase();
    const orderNumber = `SN-${datePart}-${randPart}`;

    const order = await Order.create({
      orderNumber,
      ownerKey,
      userId: session.userId,
      customerName: session.name,
      customerEmail: session.email,
      items: orderItems,
      shippingAddress: parsed.data,
      paymentMethod: "COD",
      subtotal,
      shippingFee,
      tax,
      total,
      status: "PENDING",
      statusHistory: [
        {
          status: "PENDING",
          changedBy: session.userId,
          changedByName: session.name,
          role: "USER",
          reason: "Order placed (Cash on Delivery)",
          changedAt: now,
        },
      ],
    });

    await Cart.findOneAndUpdate({ ownerKey }, { $set: { items: [] } });

    revalidatePath("/orders");
    revalidatePath("/cart");
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");

    return { success: true, orderId: String(order._id) };
  } catch (err) {
    // Roll back stock decrements on any failure
    for (const item of decremented) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity },
      }).catch(() => {});
    }

    return {
      success: false,
      error: (err as Error).message || "Failed to place order.",
    };
  }
}
