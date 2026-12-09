import Link from "next/link";
import mongoose from "mongoose";
import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { getAllowedTransitions, type OrderStatus } from "@/lib/order-status";
import Order from "@/models/order";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import AdminOrderActions from "@/components/admin/AdminOrderActions";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return notFound();

  await connectToDatabase();
  const order = await Order.findById(id).lean();
  if (!order) return notFound();

  const allowedNextStatuses = getAllowedTransitions(
    order.status as OrderStatus,
    "ADMIN",
    order.deliveredAt
  );

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <Link href="/admin/orders" style={{ fontSize: "14px" }}>
            ← Back to Orders
          </Link>
          <h1 style={{ marginTop: "6px" }}>Order {order.orderNumber}</h1>
          <p style={{ color: "#6b7280", fontSize: "14px" }}>
            Customer: {order.customerName} ({order.customerEmail}) · Placed{" "}
            {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <OrderStatusBadge status={order.status as OrderStatus} />
      </div>

      <div className="cart-grid">
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="card-box">
            <h2 style={{ fontSize: "18px", marginBottom: "14px" }}>Order Items</h2>
            {order.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="cart-row">
                <img
                  src={item.image || "/file.svg"}
                  alt={item.name}
                  className="cart-thumb"
                />
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700 }}>{item.name}</p>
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
              Status History Timeline
            </h2>
            <div className="timeline-list">
              {[...order.statusHistory].reverse().map((entry, idx) => (
                <div key={idx} className="timeline-item">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "8px",
                      flexWrap: "wrap",
                    }}
                  >
                    <OrderStatusBadge status={entry.status as OrderStatus} />
                    <span style={{ fontSize: "12px", color: "#6b7280" }}>
                      {new Date(entry.changedAt).toLocaleString()}
                    </span>
                  </div>
                  <p style={{ fontSize: "13px", marginTop: "6px" }}>
                    By <strong>{entry.changedByName}</strong> ({entry.role})
                  </p>
                  {entry.reason && (
                    <p style={{ fontSize: "13px", color: "#6b7280" }}>
                      Reason: {entry.reason}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div className="cart-summary-card">
            <h2 style={{ fontSize: "18px", marginBottom: "10px" }}>
              Shipping Details
            </h2>
            <p style={{ fontWeight: 700 }}>{order.shippingAddress.fullName}</p>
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
              Totals &amp; Status Actions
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
              <span>Total (COD)</span>
              <span>${order.total.toFixed(2)}</span>
            </div>

            <AdminOrderActions
              orderId={String(order._id)}
              allowedNextStatuses={allowedNextStatuses}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
