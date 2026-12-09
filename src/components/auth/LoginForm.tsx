"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { syncAfterLogin } from "@/lib/sync-client";
import { useCart } from "@/context/CartContext";

export default function LoginForm({
  defaultPortal,
}: {
  defaultPortal?: "customer" | "admin";
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSessionAndCart } = useCart();

  const rawCallback =
    searchParams.get("callbackUrl") || searchParams.get("from") || "/";
  const callbackUrl = rawCallback.startsWith("/") ? rawCallback : "/";

  const initialPortal: "customer" | "admin" =
    defaultPortal ||
    (callbackUrl.startsWith("/admin") ? "admin" : "customer");

  const [portal, setPortal] = useState<"customer" | "admin">(initialPortal);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function fillDemoAdmin() {
    setPortal("admin");
    setEmail("admin@shopnow.com");
    setPassword("Admin@123");
    setError("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!email.trim() || !password) {
      setError("Please fill in all fields.");
      setSuccess("");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          portal,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Invalid email or password.");
        setSuccess("");
        return;
      }

      await syncAfterLogin();
      await refreshSessionAndCart();

      setSuccess("Login successful! Redirecting...");
      const target =
        portal === "admin" || (callbackUrl === "/" && data.role === "ADMIN")
          ? "/admin"
          : callbackUrl;
      router.push(target);
      router.refresh();
    } catch {
      setError("An unexpected network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "8px",
            marginBottom: "20px",
            background: "#f3f4f6",
            padding: "4px",
            borderRadius: "8px",
          }}
        >
          <button
            type="button"
            onClick={() => {
              setPortal("customer");
              setError("");
            }}
            className="btn"
            style={{
              border: "none",
              background: portal === "customer" ? "#ffffff" : "transparent",
              color: portal === "customer" ? "#111827" : "#6b7280",
              boxShadow:
                portal === "customer"
                  ? "0 1px 2px rgba(0,0,0,0.08)"
                  : "none",
            }}
          >
            Customer Login
          </button>
          <button
            type="button"
            onClick={() => {
              setPortal("admin");
              setError("");
            }}
            className="btn"
            style={{
              border: "none",
              background: portal === "admin" ? "#2563eb" : "transparent",
              color: portal === "admin" ? "#ffffff" : "#6b7280",
              boxShadow:
                portal === "admin" ? "0 1px 2px rgba(0,0,0,0.08)" : "none",
            }}
          >
            Admin Login
          </button>
        </div>

        <h1>{portal === "admin" ? "Admin Log In" : "Log In"}</h1>
        <p className="auth-subtitle">
          {portal === "admin"
            ? "Sign in to access the ShopNow Admin Panel"
            : "Welcome back to ShopNow"}
        </p>

        {portal === "admin" && (
          <div
            style={{
              background: "#eff6ff",
              border: "1px solid #bfdbfe",
              borderRadius: "8px",
              padding: "10px 12px",
              marginBottom: "16px",
              fontSize: "13px",
              color: "#1e3a8a",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "8px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <strong>Default Admin:</strong>{" "}
              <code>admin@shopnow.com</code> / <code>Admin@123</code>
            </div>
            <button
              type="button"
              onClick={fillDemoAdmin}
              className="btn"
              style={{ fontSize: "12px", padding: "4px 10px" }}
            >
              Fill Admin
            </button>
          </div>
        )}

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={
                portal === "admin" ? "admin@shopnow.com" : "you@example.com"
              }
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading
              ? "Signing in..."
              : portal === "admin"
                ? "Log In to Admin Panel"
                : "Log In"}
          </button>
        </form>

        <div className="auth-switch">
          {portal === "admin" ? (
            <>
              Customer account?{" "}
              <Link href="/register">Create an account</Link>
            </>
          ) : (
            <>
              No account? <Link href="/register">Create an account</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
