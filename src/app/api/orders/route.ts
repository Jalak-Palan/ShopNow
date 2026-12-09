import { connectToDatabase } from "@/lib/db";
import { getServerSession } from "@/lib/auth/session";
import Order from "@/models/order";

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session) {
      return Response.json({ error: "Unauthorized", orders: [] }, { status: 401 });
    }

    const { isFallback } = await connectToDatabase();
    if (isFallback) {
      return Response.json(
        { error: "Database unavailable", orders: [] },
        { status: 503 }
      );
    }

    const filter = session.role === "ADMIN" ? {} : { userId: session.userId };
    const orders = await Order.find(filter).sort({ createdAt: -1 }).lean();

    return Response.json({ orders }, { status: 200 });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return Response.json({ error: "Failed to load orders" }, { status: 500 });
  }
}
