"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { syncAfterLogin } from "@/lib/sync-client";
import { useCart } from "@/context/CartContext";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSessionAndCart } = useCart();

  const rawCallback =
    searchParams.get("callbackUrl") || searchParams.get("from") || "/";
  const callbackUrl = rawCallback.startsWith("/") ? rawCallback : "/";

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value.trim();
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;

    if (!email || !password) {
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
        body: JSON.stringify({ email, password }),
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
        callbackUrl === "/" && data.role === "ADMIN" ? "/admin" : callbackUrl;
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
        <h1>Log In</h1>
        <p className="auth-subtitle">Welcome back to ShopNow</p>

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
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
              placeholder="Password"
              required
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Signing in..." : "Log In"}
          </button>
        </form>

        <div className="auth-switch">
          No account? <Link href="/register">Create an account</Link>
        </div>
      </div>
    </div>
  );
}
