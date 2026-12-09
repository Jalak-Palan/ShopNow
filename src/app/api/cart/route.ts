import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";
import { getServerSession } from "@/lib/auth/session";
import Cart, { type ICartItem } from "@/models/cart";
import Product from "@/models/product";

interface IncomingCartItem {
  productId: string;
  variant?: string;
  quantity: number;
}

async function sanitizeAndCapItems(rawItems: ICartItem[]) {
  if (rawItems.length === 0) return [];

  const validObjectIds = rawItems
    .map((i) => i.productId)
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  if (validObjectIds.length === 0) return [];

  const products = await Product.find({
    _id: { $in: validObjectIds },
    isActive: true,
    stock: { $gt: 0 },
  }).lean();

  const productMap = new Map(products.map((p) => [String(p._id), p]));
  const result: (ICartItem & { stock: number })[] = [];

  for (const item of rawItems) {
    const product = productMap.get(String(item.productId));
    if (!product) continue;

    const variant = item.variant || "Standard";
    const qty = Math.min(Math.max(1, Math.floor(item.quantity)), product.stock);
    if (qty < 1) continue;

    const existingIdx = result.findIndex(
      (r) => r.productId === String(product._id) && r.variant === variant
    );
    if (existingIdx >= 0) {
      result[existingIdx].quantity = Math.min(
        result[existingIdx].quantity + qty,
        product.stock
      );
    } else {
      result.push({
        productId: String(product._id),
        name: product.name,
        price: product.price,
        image: product.images[0] || "",
        variant,
        quantity: qty,
        stock: product.stock,
      });
    }
  }

  return result;
}

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session) {
      return Response.json({ items: [], authenticated: false }, { status: 200 });
    }

    const { isFallback } = await connectToDatabase();
    if (isFallback) {
      return Response.json({ error: "Database unavailable", items: [] }, { status: 503 });
    }

    const ownerKey = `user:${session.userId}`;
    const cart = await Cart.findOne({ ownerKey });
    if (!cart) {
      return Response.json({ items: [], authenticated: true }, { status: 200 });
    }

    const sanitized = await sanitizeAndCapItems(cart.items);
    if (sanitized.length !== cart.items.length) {
      cart.items = sanitized.map(({ productId, name, price, image, variant, quantity }) => ({
        productId,
        name,
        price,
        image,
        variant,
        quantity,
      }));
      await cart.save();
    }

    return Response.json({ items: sanitized, authenticated: true }, { status: 200 });
  } catch (error) {
    console.error("GET /api/cart error:", error);
    return Response.json({ error: "Failed to load cart" }, { status: 500 });
  }
}

/**
 * PUT /api/cart
 * Merges guest cart items (from localStorage) into the user's DB cart on login,
 * or replaces DB cart when `mode === "replace"`.
 */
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
    const incoming: IncomingCartItem[] = Array.isArray(body?.items) ? body.items : [];
    const mode: "merge" | "replace" = body?.mode === "replace" ? "replace" : "merge";

    const ownerKey = `user:${session.userId}`;
    const existingCart = await Cart.findOne({ ownerKey });

    const combinedRaw: ICartItem[] =
      mode === "replace"
        ? incoming.map((i) => ({
            productId: String(i.productId),
            name: "",
            price: 0,
            image: "",
            variant: i.variant || "Standard",
            quantity: Number(i.quantity) || 1,
          }))
        : [
            ...(existingCart?.items || []),
            ...incoming.map((i) => ({
              productId: String(i.productId),
              name: "",
              price: 0,
              image: "",
              variant: i.variant || "Standard",
              quantity: Number(i.quantity) || 1,
            })),
          ];

    const sanitized = await sanitizeAndCapItems(combinedRaw);

    await Cart.findOneAndUpdate(
      { ownerKey },
      {
        $set: {
          userId: session.userId,
          items: sanitized.map(({ productId, name, price, image, variant, quantity }) => ({
            productId,
            name,
            price,
            image,
            variant,
            quantity,
          })),
        },
      },
      { upsert: true, new: true }
    );

    return Response.json({ items: sanitized }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/cart error:", error);
    return Response.json({ error: "Failed to sync cart" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const session = await getServerSession();
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    await Cart.findOneAndUpdate(
      { ownerKey: `user:${session.userId}` },
      { $set: { items: [] } }
    );

    return Response.json({ items: [] }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/cart error:", error);
    return Response.json({ error: "Failed to clear cart" }, { status: 500 });
  }
}
