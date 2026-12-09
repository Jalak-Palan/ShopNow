import { connectToDatabase } from "@/lib/db";
import Cart, { type ICartItem } from "@/models/cart";
import Order from "@/models/order";
import { attachGuestCookieIfNeeded, resolveCartOwner } from "@/lib/cart-owner";

export async function GET() {
  try {
    const { isFallback } = await connectToDatabase();
    if (isFallback) {
      return Response.json({ error: "Database unavailable", orders: [] }, { status: 503 });
    }

    const owner = await resolveCartOwner(false);
    if (!owner.ownerKey) {
      return Response.json({ orders: [] }, { status: 200 });
    }

    const orders = await Order.find({ ownerKey: owner.ownerKey })
      .sort({ createdAt: -1 })
      .lean();

    return Response.json({ orders }, { status: 200 });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return Response.json({ error: "Failed to load orders" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { isFallback } = await connectToDatabase();
    if (isFallback) {
      return Response.json({ error: "Database unavailable" }, { status: 503 });
    }

    const owner = await resolveCartOwner(true);
    await attachGuestCookieIfNeeded(owner.newSessionId);

    const body = await request.json().catch(() => ({}));
    const cart = await Cart.findOne({ ownerKey: owner.ownerKey });

    let items: ICartItem[] = cart?.items ? [...cart.items] : [];
    if (items.length === 0 && Array.isArray(body?.items)) {
      items = body.items.filter(
        (item: ICartItem) =>
          item &&
          (typeof item.id === "string" || typeof item.id === "number") &&
          typeof item.title === "string" &&
          typeof item.price === "number" &&
          typeof item.quantity === "number" &&
          item.quantity > 0
      );
    }

    if (items.length === 0) {
      return Response.json({ error: "Cart is empty" }, { status: 400 });
    }

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal >= 50 ? 0 : 9.99;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const total = Math.round((subtotal + shipping + tax) * 100) / 100;

    const order = await Order.create({
      ownerKey: owner.ownerKey,
      userId: owner.userId,
      items,
      subtotal: Math.round(subtotal * 100) / 100,
      shipping,
      tax,
      total,
      status: "CONFIRMED",
    });

    await Cart.findOneAndUpdate(
      { ownerKey: owner.ownerKey },
      { $set: { items: [] } }
    );

    return Response.json(
      {
        order: {
          id: order._id.toString(),
          items: order.items,
          subtotal: order.subtotal,
          shipping: order.shipping,
          tax: order.tax,
          total: order.total,
          status: order.status,
          createdAt: order.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return Response.json({ error: "Failed to place order" }, { status: 500 });
  }
}
