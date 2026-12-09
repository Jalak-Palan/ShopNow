import Link from "next/link";
import { connectToDatabase } from "@/lib/db";
import Order from "@/models/order";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/order-status";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Orders – ShopNow",
};

const PAGE_SIZE = 10;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  await connectToDatabase();

  const params = await searchParams;
  const status = (params.status || "PENDING").toUpperCase();
  const q = (params.q || "").trim();
  const page = Math.max(1, Number(params.page || "1") || 1);

  const filter: Record<string, unknown> = {};
  if (status !== "ALL" && ORDER_STATUSES.includes(status as OrderStatus)) {
    filter.status = status;
  }
  if (q) {
    filter.$or = [
      { orderNumber: { $regex: q, $options: "i" } },
      { customerEmail: { $regex: q, $options: "i" } },
      { customerName: { $regex: q, $options: "i" } },
    ];
  }

  const [totalCount, orders] = await Promise.all([
    Order.countDocuments(filter),
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  function buildHref(nextStatus: string, nextPage = 1) {
    const sp = new URLSearchParams();
    sp.set("status", nextStatus);
    if (q) sp.set("q", q);
    if (nextPage > 1) sp.set("page", String(nextPage));
    return `/admin/orders?${sp.toString()}`;
  }

  const tabs = ["ALL", ...ORDER_STATUSES];

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Order Management</h1>
          <p style={{ color: "#6b7280", fontSize: "14px" }}>
            Showing {orders.length} of {totalCount} orders ({status})
          </p>
        </div>
      </div>

      <form
        method="GET"
        action="/admin/orders"
        style={{ display: "flex", gap: "10px", marginBottom: "16px", flexWrap: "wrap" }}
      >
        <input type="hidden" name="status" value={status} />
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Search order # or customer email..."
          style={{
            padding: "8px 12px",
            border: "1px solid #d1d5db",
            borderRadius: "6px",
            minWidth: "280px",
          }}
        />
        <button type="submit" className="btn btn-primary">
          Search
        </button>
        {q && (
          <Link href={`/admin/orders?status=${status}`} className="btn">
            Clear
          </Link>
        )}
      </form>

      <div className="tabs-row" style={{ marginBottom: "20px" }}>
        {tabs.map((tab) => (
          <Link
            key={tab}
            href={buildHref(tab, 1)}
            className={status === tab ? "btn btn-primary" : "btn"}
            style={{ fontSize: "12px", padding: "5px 11px" }}
          >
            {tab.replace(/_/g, " ")}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="empty-box">
          <p style={{ color: "#6b7280" }}>No orders match this status or search.</p>
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const itemCount = order.items.reduce(
                    (s, i) => s + i.quantity,
                    0
                  );
                  return (
                    <tr key={String(order._id)}>
                      <td>
                        <strong>{order.orderNumber}</strong>
                      </td>
                      <td>
                        <div>{order.customerName}</div>
                        <div style={{ fontSize: "12px", color: "#6b7280" }}>
                          {order.customerEmail}
                        </div>
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td>{itemCount}</td>
                      <td>
                        <strong>${order.total.toFixed(2)}</strong>
                      </td>
                      <td>
                        <OrderStatusBadge status={order.status as OrderStatus} />
                      </td>
                      <td>
                        <Link
                          href={`/admin/orders/${String(order._id)}`}
                          className="btn btn-primary"
                          style={{ fontSize: "12px", padding: "5px 12px" }}
                        >
                          Open
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination-row">
              {page > 1 && (
                <Link href={buildHref(status, page - 1)} className="btn">
                  Previous
                </Link>
              )}
              <span style={{ fontSize: "14px", color: "#4b5563" }}>
                Page {page} of {totalPages}
              </span>
              {page < totalPages && (
                <Link href={buildHref(status, page + 1)} className="btn">
                  Next
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
