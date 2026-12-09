import Link from "next/link";
import { connectToDatabase } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import Order from "@/models/order";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import type { OrderStatus } from "@/lib/order-status";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Orders – ShopNow",
};

const FILTER_TABS = [
  { key: "ALL", label: "All" },
  { key: "ACTIVE", label: "Active" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "RETURNS", label: "Returns" },
] as const;

export default async function MyOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const session = await requireUser("/orders");
  const { filter = "ALL" } = await searchParams;

  await connectToDatabase();

  const query: Record<string, unknown> = { userId: session.userId };
  if (filter === "ACTIVE") {
    query.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (filter === "DELIVERED") {
    query.status = "DELIVERED";
  } else if (filter === "CANCELLED") {
    query.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (filter === "RETURNS") {
    query.status = { $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"] };
  }

  const orders = await Order.find(query).sort({ createdAt: -1 }).lean();

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "24px" }}>
        <h1>My Orders</h1>
        <p>Track status, cancel pending orders, or request a return</p>
      </div>

      <div className="section" style={{ paddingTop: 0 }}>
        <div className="tabs-row" style={{ marginBottom: "20px" }}>
          {FILTER_TABS.map((t) => (
            <Link
              key={t.key}
              href={t.key === "ALL" ? "/orders" : `/orders?filter=${t.key}`}
              className={filter === t.key ? "btn btn-primary" : "btn"}
            >
              {t.label}
            </Link>
          ))}
        </div>

        {orders.length === 0 ? (
          <div className="empty-box">
            <h2 style={{ marginBottom: "8px" }}>No orders found</h2>
            <p style={{ color: "#6b7280", marginBottom: "16px" }}>
              No orders match this filter yet.
            </p>
            <Link href="/products" className="btn btn-primary">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const itemsCount = order.items.reduce(
                    (sum, i) => sum + i.quantity,
                    0
                  );
                  return (
                    <tr key={String(order._id)}>
                      <td>
                        <strong>{order.orderNumber}</strong>
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td>{itemsCount}</td>
                      <td>
                        <strong>${order.total.toFixed(2)}</strong>
                      </td>
                      <td>
                        <OrderStatusBadge status={order.status as OrderStatus} />
                      </td>
                      <td>
                        <Link
                          href={`/orders/${String(order._id)}`}
                          className="btn"
                          style={{ fontSize: "13px", padding: "5px 12px" }}
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
