import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { getServerSession } from "@/lib/auth/session";
import Wishlist from "@/models/wishlist";
import Product from "@/models/product";

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session) {
      return Response.json({ productIds: [], authenticated: false }, { status: 200 });
    }

    const { isFallback } = await connectToDatabase();
    if (isFallback) {
      return Response.json({ productIds: [] }, { status: 503 });
    }

    const doc = await Wishlist.findOne({ userId: session.userId }).lean();
    return Response.json(
      { productIds: doc?.productIds || [], authenticated: true },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/wishlist error:", error);
    return Response.json({ error: "Failed to load wishlist" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession();
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { isFallback } = await connectToDatabase();
    if (isFallback) {
      return Response.json({ error: "Database unavailable" }, { status: 503 });
    }

    const body = await request.json().catch(() => ({}));
    const rawIds: string[] = Array.isArray(body?.productIds)
      ? body.productIds.map(String)
      : [];
    const mode: "merge" | "replace" = body?.mode === "replace" ? "replace" : "merge";

    const existing = await Wishlist.findOne({ userId: session.userId }).lean();
    const combined =
      mode === "replace"
        ? Array.from(new Set(rawIds))
        : Array.from(new Set([...(existing?.productIds || []), ...rawIds]));

    const validIds = combined.filter((id) => mongoose.Types.ObjectId.isValid(id));
    const activeProducts = await Product.find({
      _id: { $in: validIds },
      isActive: true,
    })
      .select("_id")
      .lean();
    const activeIds = activeProducts.map((p) => String(p._id));

    await Wishlist.findOneAndUpdate(
      { userId: session.userId },
      { $set: { productIds: activeIds } },
      { upsert: true, new: true }
    );

    return Response.json({ productIds: activeIds }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/wishlist error:", error);
    return Response.json({ error: "Failed to sync wishlist" }, { status: 500 });
  }
}
