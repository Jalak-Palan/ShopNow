"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/db";
import { getServerSession } from "@/lib/auth/session";
import { reviewSchema, type ReviewFormValues } from "@/lib/schemas";
import Order from "@/models/order";
import Product from "@/models/product";
import Review from "@/models/review";

export async function recalculateProductRating(productId: string) {
  if (!mongoose.Types.ObjectId.isValid(productId)) return;
  const objId = new mongoose.Types.ObjectId(productId);

  const stats = await Review.aggregate([
    { $match: { productId: objId } },
    {
      $group: {
        _id: "$productId",
        avgRating: { $avg: "$rating" },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  const avg = stats[0]?.avgRating ? Math.round(stats[0].avgRating * 10) / 10 : 0;
  const count = stats[0]?.numReviews || 0;

  await Product.findByIdAndUpdate(productId, {
    $set: { rating: avg, numReviews: count },
  });
}

export async function upsertReviewAction(
  productId: string,
  values: ReviewFormValues
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession();
  if (!session) {
    return { success: false, error: "Please log in to write a review." };
  }

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return { success: false, error: "Invalid product ID." };
  }

  const parsed = reviewSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid review input.",
    };
  }

  await connectToDatabase();

  const deliveredOrder = await Order.findOne({
    userId: session.userId,
    status: "DELIVERED",
    "items.productId": productId,
  }).lean();

  if (!deliveredOrder) {
    return {
      success: false,
      error: "Only customers with a delivered order for this product can review it.",
    };
  }

  await Review.findOneAndUpdate(
    { productId: new mongoose.Types.ObjectId(productId), userId: session.userId },
    {
      $set: {
        userName: session.name,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        verifiedPurchase: true,
      },
    },
    { upsert: true, new: true }
  );

  await recalculateProductRating(productId);

  revalidatePath(`/products/${productId}`);
  revalidatePath("/products");
  revalidatePath("/admin/reviews");
  revalidatePath("/admin/products");

  return { success: true };
}

export async function deleteReviewAction(
  reviewId: string
): Promise<{ success: boolean; error?: string }> {
  const session = await getServerSession();
  if (!session) {
    return { success: false, error: "Unauthorized." };
  }

  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    return { success: false, error: "Invalid review ID." };
  }

  await connectToDatabase();
  const review = await Review.findById(reviewId);
  if (!review) {
    return { success: false, error: "Review not found." };
  }

  if (review.userId !== session.userId && session.role !== "ADMIN") {
    return { success: false, error: "You can only delete your own review." };
  }

  const productId = String(review.productId);
  await Review.findByIdAndDelete(reviewId);
  await recalculateProductRating(productId);

  revalidatePath(`/products/${productId}`);
  revalidatePath("/products");
  revalidatePath("/admin/reviews");
  revalidatePath("/admin/products");

  return { success: true };
}
