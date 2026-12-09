import Link from "next/link";
import mongoose from "mongoose";
import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { getAllowedTransitions, type OrderStatus } from "@/lib/order-status";
import Order from "@/models/order";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import UserOrderActions from "@/components/UserOrderActions";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireUser(`/orders/${id}`);

  if (!mongoose.Types.ObjectId.isValid(id)) return notFound();

  await connectToDatabase();
  const order = await Order.findOne({ _id: id, userId: session.userId }).lean();
  if (!order) return notFound();

  const allowed = getAllowedTransitions(
    order.status as OrderStatus,
    "USER",
    order.deliveredAt
  );
  const canCancel = allowed.includes("CANCELLED");
  const canReturn = allowed.includes("RETURN_REQUESTED");

  return (
    <div className="section" style={{ maxWidth: "980px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <Link href="/orders" style={{ fontSize: "14px" }}>
            ← Back to My Orders
          </Link>
          <h1 style={{ fontSize: "26px", marginTop: "6px" }}>
            Order {order.orderNumber}
          </h1>
          <p style={{ color: "#6b7280", fontSize: "14px" }}>
            Placed on {new Date(order.createdAt).toLocaleString()} · Payment: Cash on Delivery
          </p>
        </div>
        <OrderStatusBadge status={order.status as OrderStatus} />
      </div>

      <div className="cart-grid">
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="card-box">
            <h2 style={{ fontSize: "18px", marginBottom: "14px" }}>Items</h2>
            {order.items.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="cart-row"
              >
                <img
                  src={item.image || "/file.svg"}
                  alt={item.name}
                  className="cart-thumb"
                />
                <div style={{ flex: 1 }}>
                  <Link
                    href={`/products/${item.productId}`}
                    style={{ fontWeight: 700, color: "#111827" }}
                  >
                    {item.name}
                  </Link>
                  <p style={{ fontSize: "13px", color: "#6b7280" }}>
                    Variant: {item.variant} · Qty: {item.quantity} × $
                    {item.price.toFixed(2)}
                  </p>
                </div>
                <strong>${(item.price * item.quantity).toFixed(2)}</strong>
              </div>
            ))}
          </div>

          <div className="card-box">
            <h2 style={{ fontSize: "18px", marginBottom: "14px" }}>
              Status Timeline
            </h2>
            <div className="timeline-list">
              {[...order.statusHistory].reverse().map((entry, idx) => (
                <div key={idx} className="timeline-item">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "10px",
                      flexWrap: "wrap",
                    }}
                  >
                    <OrderStatusBadge status={entry.status as OrderStatus} />
                    <span style={{ fontSize: "12px", color: "#6b7280" }}>
                      {new Date(entry.changedAt).toLocaleString()}
                    </span>
                  </div>
                  <p style={{ fontSize: "13px", color: "#374151", marginTop: "6px" }}>
                    Updated by <strong>{entry.changedByName}</strong> ({entry.role})
                  </p>
                  {entry.reason && (
                    <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "2px" }}>
                      Note: {entry.reason}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="cart-summary-card">
            <h2 style={{ fontSize: "18px", marginBottom: "12px" }}>
              Shipping Address
            </h2>
            <p style={{ fontSize: "14px", fontWeight: 700 }}>
              {order.shippingAddress.fullName}
            </p>
            <p style={{ fontSize: "14px", color: "#4b5563" }}>
              {order.shippingAddress.addressLine}
            </p>
            <p style={{ fontSize: "14px", color: "#4b5563" }}>
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
            <p style={{ fontSize: "14px", color: "#4b5563", marginTop: "4px" }}>
              Phone: {order.shippingAddress.phone}
            </p>
          </div>

          <div className="cart-summary-card">
            <h2 style={{ fontSize: "18px", marginBottom: "12px" }}>
              Payment Summary
            </h2>
            <div className="summary-line">
              <span>Subtotal</span>
              <span>${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-line">
              <span>Shipping</span>
              <span>
                {order.shippingFee === 0
                  ? "Free"
                  : `$${order.shippingFee.toFixed(2)}`}
              </span>
            </div>
            <div className="summary-line">
              <span>Tax</span>
              <span>${order.tax.toFixed(2)}</span>
            </div>
            <div className="summary-total">
              <span>Total</span>
              <span>${order.total.toFixed(2)}</span>
            </div>

            <UserOrderActions
              orderId={String(order._id)}
              canCancel={canCancel}
              canReturn={canReturn}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
