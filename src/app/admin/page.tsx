import Link from "next/link";
import { connectToDatabase } from "@/lib/db";
import Order from "@/models/order";
import Product from "@/models/product";
import RevenueEntry from "@/models/revenue";
import User from "@/models/user";
import {
  getLast7DaysBuckets,
  getLastWeekRange,
  getThisMonthRange,
  getThisWeekRange,
  getTodayRange,
  getYesterdayRange,
} from "@/lib/date-ranges";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import type { OrderStatus } from "@/lib/order-status";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Dashboard – ShopNow",
};

async function sumRevenueInRange(start?: Date, end?: Date): Promise<number> {
  const match: Record<string, unknown> = {};
  if (start || end) {
    const createdAt: Record<string, Date> = {};
    if (start) createdAt.$gte = start;
    if (end) createdAt.$lt = end;
    match.createdAt = createdAt;
  }

  const pipeline: Record<string, unknown>[] = [];
  if (Object.keys(match).length > 0) {
    pipeline.push({ $match: match });
  }
  pipeline.push({
    $group: {
      _id: null,
      total: { $sum: "$amount" },
    },
  });

  const res = await RevenueEntry.aggregate(pipeline as never[]);
  return Math.round(((res[0]?.total as number) || 0) * 100) / 100;
}

export default async function AdminDashboardPage() {
  await connectToDatabase();

  const now = new Date();
  const todayRange = getTodayRange(now);
  const yesterdayRange = getYesterdayRange(now);
  const thisWeekRange = getThisWeekRange(now);
  const lastWeekRange = getLastWeekRange(now);
  const thisMonthRange = getThisMonthRange(now);
  const last7Days = getLast7DaysBuckets(now);

  const [
    orderStatusCounts,
    todayRevenue,
    yesterdayRevenue,
    thisWeekRevenue,
    lastWeekRevenue,
    thisMonthRevenue,
    totalRevenue,
    recentOrders,
    lowStockProducts,
    totalProducts,
    totalCustomers,
    dailyRevenueRows,
  ] = await Promise.all([
    Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    sumRevenueInRange(todayRange.start, now),
    sumRevenueInRange(yesterdayRange.start, yesterdayRange.end),
    sumRevenueInRange(thisWeekRange.start, now),
    sumRevenueInRange(lastWeekRange.start, lastWeekRange.end),
    sumRevenueInRange(thisMonthRange.start, now),
    sumRevenueInRange(),
    Order.find({}).sort({ createdAt: -1 }).limit(8).lean(),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(8)
      .lean(),
    Product.countDocuments({ isActive: true }),
    User.countDocuments(),
    RevenueEntry.aggregate([
      { $match: { createdAt: { $gte: last7Days[0].start } } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          total: { $sum: "$amount" },
        },
      },
    ]),
  ]);

  const countByStatus = new Map<string, number>();
  let totalOrders = 0;
  for (const row of orderStatusCounts) {
    const count = Number(row.count) || 0;
    countByStatus.set(String(row._id), count);
    totalOrders += count;
  }

  const pendingOrders = countByStatus.get("PENDING") || 0;
  const inProgressOrders =
    (countByStatus.get("CONFIRMED") || 0) +
    (countByStatus.get("SHIPPED") || 0);
  const deliveredOrders = countByStatus.get("DELIVERED") || 0;
  const cancelledRejectedOrders =
    (countByStatus.get("CANCELLED") || 0) +
    (countByStatus.get("REJECTED") || 0);
  const returnRequests = countByStatus.get("RETURN_REQUESTED") || 0;

  const dailyMap = new Map<string, number>();
  for (const row of dailyRevenueRows) {
    dailyMap.set(String(row._id), Number(row.total) || 0);
  }
  const chartData = last7Days.map((b) => ({
    label: b.label,
    amount: Math.round((dailyMap.get(b.key) || 0) * 100) / 100,
  }));
  const maxChartAmount = Math.max(1, ...chartData.map((d) => Math.abs(d.amount)));

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Admin Dashboard</h1>
          <p style={{ color: "#6b7280", fontSize: "14px" }}>
            Live order metrics, Cash-on-Delivery ledger revenue, and inventory alerts
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <Link href="/admin/orders" className="btn btn-primary">
            Manage Orders ({pendingOrders} Pending)
          </Link>
          <Link href="/admin/products/new" className="btn">
            + Add Product
          </Link>
        </div>
      </div>

      {/* Order Statistics */}
      <h2 className="admin-section-title">Order Statistics</h2>
      <div className="stats-grid-3" style={{ marginBottom: "24px" }}>
        <div className="stat-card">
          <p className="stat-label">Total Orders</p>
          <p className="stat-value">{totalOrders}</p>
        </div>
        <div className="stat-card" style={{ borderLeft: "4px solid #f59e0b" }}>
          <p className="stat-label">Pending Orders</p>
          <p className="stat-value">{pendingOrders}</p>
        </div>
        <div className="stat-card" style={{ borderLeft: "4px solid #2563eb" }}>
          <p className="stat-label">Confirmed / Shipped</p>
          <p className="stat-value">{inProgressOrders}</p>
        </div>
        <div className="stat-card" style={{ borderLeft: "4px solid #16a34a" }}>
          <p className="stat-label">Delivered Orders</p>
          <p className="stat-value">{deliveredOrders}</p>
        </div>
        <div className="stat-card" style={{ borderLeft: "4px solid #dc2626" }}>
          <p className="stat-label">Cancelled / Rejected</p>
          <p className="stat-value">{cancelledRejectedOrders}</p>
        </div>
        <div className="stat-card" style={{ borderLeft: "4px solid #ea580c" }}>
          <p className="stat-label">Return Requests</p>
          <p className="stat-value">{returnRequests}</p>
        </div>
      </div>

      {/* Revenue Ledger Cards */}
      <h2 className="admin-section-title">Revenue Ledger (Delivered Sales − Returns)</h2>
      <div className="stats-grid-3" style={{ marginBottom: "24px" }}>
        <div className="stat-card">
          <p className="stat-label">Today&apos;s Revenue</p>
          <p className="stat-value">${todayRevenue.toFixed(2)}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Yesterday&apos;s Revenue</p>
          <p className="stat-value">${yesterdayRevenue.toFixed(2)}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">This Week (Mon–Now)</p>
          <p className="stat-value">${thisWeekRevenue.toFixed(2)}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Last Week (Mon–Sun)</p>
          <p className="stat-value">${lastWeekRevenue.toFixed(2)}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">This Month</p>
          <p className="stat-value">${thisMonthRevenue.toFixed(2)}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Total Net Revenue</p>
          <p className="stat-value">${totalRevenue.toFixed(2)}</p>
        </div>
      </div>

      {/* Store Summary + 7-Day Chart */}
      <div className="admin-two-col" style={{ marginBottom: "24px" }}>
        <div className="card-box">
          <h3 style={{ fontSize: "16px", marginBottom: "14px" }}>
            Last 7 Days Revenue
          </h3>
          <div className="mini-chart">
            {chartData.map((d) => {
              const heightPct = Math.max(
                4,
                Math.round((Math.abs(d.amount) / maxChartAmount) * 100)
              );
              return (
                <div key={d.label} className="mini-chart-col">
                  <span className="mini-chart-val">${d.amount.toFixed(0)}</span>
                  <div className="mini-chart-track">
                    <div
                      className="mini-chart-bar"
                      style={{
                        height: `${heightPct}%`,
                        backgroundColor: d.amount < 0 ? "#ef4444" : "#2563eb",
                      }}
                    />
                  </div>
                  <span className="mini-chart-label">{d.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card-box">
          <h3 style={{ fontSize: "16px", marginBottom: "14px" }}>
            Store Overview &amp; Low Stock (≤ 5)
          </h3>
          <div style={{ display: "flex", gap: "16px", marginBottom: "14px" }}>
            <div style={{ flex: 1, background: "#f9fafb", padding: "12px", borderRadius: "6px" }}>
              <p className="stat-label">Active Products</p>
              <p style={{ fontSize: "20px", fontWeight: 700 }}>{totalProducts}</p>
            </div>
            <div style={{ flex: 1, background: "#f9fafb", padding: "12px", borderRadius: "6px" }}>
              <p className="stat-label">Registered Users</p>
              <p style={{ fontSize: "20px", fontWeight: 700 }}>{totalCustomers}</p>
            </div>
          </div>

          {lowStockProducts.length === 0 ? (
            <p style={{ fontSize: "14px", color: "#6b7280" }}>
              All active products have healthy stock levels.
            </p>
          ) : (
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
              {lowStockProducts.map((p) => (
                <li
                  key={String(p._id)}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    fontSize: "13px",
                    padding: "6px 10px",
                    background: "#fef2f2",
                    borderRadius: "6px",
                  }}
                >
                  <Link href={`/admin/products/${String(p._id)}/edit`} style={{ fontWeight: 600 }}>
                    {p.name}
                  </Link>
                  <span style={{ color: "#dc2626", fontWeight: 700 }}>
                    {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="card-box">
        <div className="section-head-row" style={{ marginBottom: "14px" }}>
          <h2 style={{ fontSize: "18px" }}>Recent Orders</h2>
          <Link href="/admin/orders?status=ALL" className="btn">
            View All Orders
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p style={{ color: "#6b7280", fontSize: "14px" }}>No orders placed yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Manage</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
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
                    <td>
                      <strong>${order.total.toFixed(2)}</strong>
                    </td>
                    <td>
                      <OrderStatusBadge status={order.status as OrderStatus} />
                    </td>
                    <td>
                      <Link
                        href={`/admin/orders/${String(order._id)}`}
                        className="btn"
                        style={{ fontSize: "12px", padding: "4px 10px" }}
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
