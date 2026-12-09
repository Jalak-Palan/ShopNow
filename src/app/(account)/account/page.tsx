import Link from "next/link";
import { connectToDatabase } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import Order from "@/models/order";
import LogoutButton from "@/components/LogoutButton";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Account – ShopNow",
};

export default async function AccountPage() {
  const session = await requireUser("/account");
  await connectToDatabase();

  const [totalOrders, pendingOrders, deliveredOrders] = await Promise.all([
    Order.countDocuments({ userId: session.userId }),
    Order.countDocuments({ userId: session.userId, status: "PENDING" }),
    Order.countDocuments({ userId: session.userId, status: "DELIVERED" }),
  ]);

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "24px" }}>
        <h1>My Account</h1>
        <p>Manage your ShopNow profile, orders, and wishlist</p>
      </div>

      <div className="section" style={{ maxWidth: "860px", paddingTop: 0 }}>
        <div className="card-box">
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
              <h2 style={{ fontSize: "22px", fontWeight: 700 }}>
                {session.name}
              </h2>
              <p style={{ color: "#6b7280", fontSize: "14px" }}>
                {session.email} · Role: <strong>{session.role}</strong>
              </p>
            </div>
            <LogoutButton />
          </div>

          <div className="stats-grid-3" style={{ marginBottom: "24px" }}>
            <div className="stat-card">
              <p className="stat-label">Total Orders</p>
              <p className="stat-value">{totalOrders}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Pending Orders</p>
              <p className="stat-value">{pendingOrders}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">Delivered Orders</p>
              <p className="stat-value">{deliveredOrders}</p>
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <Link href="/orders" className="btn btn-primary">
              My Orders
            </Link>
            <Link href="/wishlist" className="btn">
              Wishlist
            </Link>
            <Link href="/cart" className="btn">
              View Cart
            </Link>
            {session.role === "ADMIN" && (
              <Link href="/admin" className="btn" style={{ borderColor: "#2563eb", color: "#2563eb" }}>
                Open Admin Panel
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
