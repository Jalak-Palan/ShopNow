import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentPathname, getServerSession } from "@/lib/auth/session";
import { ensureSeeded } from "@/lib/seed";
import LogoutButton from "@/components/LogoutButton";

export const dynamic = "force-dynamic";

const adminNav = [
  { label: "Dashboard", href: "/admin" },
  { label: "Orders", href: "/admin/orders" },
  { label: "Products", href: "/admin/products" },
  { label: "Add Product", href: "/admin/products/new" },
  { label: "Users", href: "/admin/users" },
  { label: "Reviews", href: "/admin/reviews" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = await getCurrentPathname("/admin");
  if (pathname.startsWith("/admin/login")) {
    return <>{children}</>;
  }

  const session = await getServerSession();
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
  }

  if (session.role !== "ADMIN") {
    return (
      <div className="auth-page">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <h1 style={{ color: "#dc2626", marginBottom: "8px" }}>Access Denied</h1>
          <p className="auth-subtitle" style={{ marginBottom: "20px" }}>
            You do not have administrator permissions to access the Admin Panel.
          </p>
          <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/" className="btn btn-primary">
              Back to Storefront
            </Link>
            <Link href="/orders" className="btn">
              My Orders
            </Link>
            <LogoutButton />
          </div>
        </div>
      </div>
    );
  }

  await ensureSeeded();

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <p className="admin-badge">ADMIN PANEL</p>
          <p className="admin-user-name">{session.name}</p>
          <p className="admin-user-email">{session.email}</p>
        </div>

        <nav className="admin-nav">
          {adminNav.map((item) => (
            <Link key={item.href} href={item.href} className="admin-nav-link">
              {item.label}
            </Link>
          ))}
        </nav>

        <div style={{ marginTop: "24px", paddingTop: "16px", borderTop: "1px solid #e5e7eb" }}>
          <Link href="/" className="btn" style={{ width: "100%", textAlign: "center" }}>
            Back to Storefront
          </Link>
        </div>
      </aside>

      <div className="admin-main">{children}</div>
    </div>
  );
}
