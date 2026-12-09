"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/product" },
  { label: "Categories", href: "/categories" },
  { label: "Items", href: "/items" },
  { label: "Contact", href: "/contact" },
  { label: "Dashboard", href: "/dashboard" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(null);
  const { totalItems, isHydrated } = useCart();

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data?.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      })
      .catch(() => setUser(null));
  }, [pathname]);

  return (
    <nav className="navbar">
      <Link href="/" className="navbar-logo">
        ShopNow
      </Link>

      <ul className="navbar-links">
        {navLinks.map((l) => (
          <li key={l.href}>
            <Link href={l.href}>
              {l.href === "/items" && isHydrated && totalItems > 0
                ? `${l.label} (${totalItems})`
                : l.label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="navbar-actions">
        <Link href="/items" className="btn" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
          <span>Cart</span>
          {isHydrated && totalItems > 0 && (
            <span
              style={{
                background: "#2563eb",
                color: "#fff",
                borderRadius: "9999px",
                padding: "1px 7px",
                fontSize: "12px",
                fontWeight: 700,
                lineHeight: "18px",
              }}
            >
              {totalItems}
            </span>
          )}
        </Link>
        {user ? (
          <>
            <span style={{ fontSize: "14px", color: "#374151", fontWeight: 500, alignSelf: "center" }}>
              Hi, {user.name?.split(" ")[0] || "User"}
            </span>
            <Link href="/dashboard" className="btn btn-primary">
              Dashboard
            </Link>
          </>
        ) : (
          <>
            <Link href="/login" className="btn">
              Log In
            </Link>
            <Link href="/signup" className="btn btn-primary">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
