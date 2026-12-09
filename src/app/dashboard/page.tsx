import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth/get-user";
import LogoutButton from "@/components/LogoutButton";
import Link from "next/link";

export const metadata = {
  title: "Dashboard – ShopNow",
};

export default async function DashboardPage() {
  const user = await getAuthenticatedUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="section" style={{ maxWidth: "800px", margin: "40px auto", padding: "0 20px" }}>
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "12px",
          padding: "32px",
          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
          <div>
            <h1 style={{ fontSize: "28px", fontWeight: 700, margin: 0, color: "#111827" }}>
              Welcome back, {user.name || "User"}!
            </h1>
            <p style={{ color: "#6b7280", marginTop: "4px" }}>
              This is a protected dashboard route guarded by JWT cookies and Proxy.
            </p>
          </div>
          <LogoutButton />
        </div>

        <div
          style={{
            background: "#f9fafb",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "20px",
            marginBottom: "24px",
          }}
        >
          <h2 style={{ fontSize: "18px", fontWeight: 600, marginBottom: "16px", color: "#374151" }}>
            Authenticated Session Details
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: "10px", fontSize: "14px" }}>
            <span style={{ fontWeight: 600, color: "#4b5563" }}>User ID:</span>
            <code style={{ background: "#e5e7eb", padding: "2px 6px", borderRadius: "4px" }}>{user.userId}</code>

            <span style={{ fontWeight: 600, color: "#4b5563" }}>Name:</span>
            <span>{user.name || "N/A"}</span>

            <span style={{ fontWeight: 600, color: "#4b5563" }}>Email:</span>
            <span>{user.email || "N/A"}</span>

            <span style={{ fontWeight: 600, color: "#4b5563" }}>Assigned Role:</span>
            <span>
              <span
                style={{
                  background: user.role === "ADMIN" ? "#dbeafe" : "#dcfce7",
                  color: user.role === "ADMIN" ? "#1e40af" : "#166534",
                  padding: "2px 8px",
                  borderRadius: "9999px",
                  fontSize: "12px",
                  fontWeight: 600,
                }}
              >
                {user.role}
              </span>
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: "12px" }}>
          <Link
            href="/items"
            className="btn btn-primary"
            style={{ textDecoration: "none" }}
          >
            Go to Cart / Items
          </Link>
          <Link
            href="/product"
            className="btn"
            style={{ textDecoration: "none" }}
          >
            Browse Products
          </Link>
        </div>
      </div>
    </div>
  );
}
