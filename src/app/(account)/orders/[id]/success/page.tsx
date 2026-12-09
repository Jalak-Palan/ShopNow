import Link from "next/link";
import mongoose from "mongoose";
import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import Order from "@/models/order";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import type { OrderStatus } from "@/lib/order-status";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireUser(`/orders/${id}/success`);

  if (!mongoose.Types.ObjectId.isValid(id)) return notFound();

  await connectToDatabase();
  const order = await Order.findOne({ _id: id, userId: session.userId }).lean();
  if (!order) return notFound();

  return (
    <div className="section" style={{ maxWidth: "760px" }}>
      <div className="card-box">
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <p
            style={{
              display: "inline-block",
              background: "#dcfce7",
              color: "#166534",
              fontWeight: 700,
              fontSize: "13px",
              padding: "4px 12px",
              borderRadius: "999px",
              marginBottom: "10px",
            }}
          >
            Order Confirmed (COD)
          </p>
          <h1 style={{ fontSize: "28px", marginBottom: "6px" }}>
            Thank you for your order!
          </h1>
          <p style={{ color: "#6b7280", fontSize: "15px" }}>
            Order Number: <strong>{order.orderNumber}</strong>
          </p>
          <div style={{ marginTop: "10px" }}>
            <OrderStatusBadge status={order.status as OrderStatus} />
          </div>
        </div>

        <div style={{ marginBottom: "20px" }}>
          <h2 style={{ fontSize: "16px", marginBottom: "10px" }}>Items Ordered</h2>
          {order.items.map((item, idx) => (
            <div
              key={`${item.productId}-${idx}`}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "8px 0",
                borderBottom: "1px solid #e5e7eb",
                fontSize: "14px",
              }}
            >
              <span>
                {item.name} ({item.variant}) × {item.quantity}
              </span>
              <strong>${(item.price * item.quantity).toFixed(2)}</strong>
            </div>
          ))}
          <div className="summary-total" style={{ marginTop: "12px" }}>
            <span>Total (Cash on Delivery)</span>
            <span>${order.total.toFixed(2)}</span>
          </div>
        </div>

        <div
          style={{
            background: "#f9fafb",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "14px",
            marginBottom: "24px",
            fontSize: "14px",
          }}
        >
          <p style={{ fontWeight: 700, marginBottom: "4px" }}>Shipping Address</p>
          <p>{order.shippingAddress.fullName}</p>
          <p>
            {order.shippingAddress.addressLine}, {order.shippingAddress.city},{" "}
            {order.shippingAddress.state} {order.shippingAddress.pincode}
          </p>
          <p>Phone: {order.shippingAddress.phone}</p>
        </div>

        <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
          <Link href={`/orders/${String(order._id)}`} className="btn btn-primary">
            View Order
          </Link>
          <Link href="/products" className="btn">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
