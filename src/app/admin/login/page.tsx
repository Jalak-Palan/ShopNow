import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";
import { ensureSeeded } from "@/lib/seed";
import LoginForm from "@/components/auth/LoginForm";
import LogoutButton from "@/components/LogoutButton";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Login – ShopNow",
};

export default async function AdminLoginPage() {
  await ensureSeeded();
  const session = await getServerSession();

  if (session?.role === "ADMIN") {
    redirect("/admin");
  }

  if (session) {
    return (
      <div className="auth-page">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <h1 style={{ color: "#dc2626", marginBottom: "8px" }}>Access Denied</h1>
          <p className="auth-subtitle" style={{ marginBottom: "20px" }}>
            You are currently logged in as a regular user ({session.email}).
            Log out first to sign in with an Admin account.
          </p>
          <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/account" className="btn btn-primary">
              Go to Account
            </Link>
            <LogoutButton />
          </div>
        </div>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="auth-page">
          <div className="auth-card">
            <h1>Admin Log In</h1>
            <p className="auth-subtitle">Loading...</p>
          </div>
        </div>
      }
    >
      <LoginForm defaultPortal="admin" />
    </Suspense>
  );
}
