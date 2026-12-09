"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import LogoutButton from "@/components/LogoutButton";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "Contact", href: "/contact" },
  { label: "About", href: "/about" },
  { label: "Admin", href: "/admin" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<{
    name?: string;
    email?: string;
    role?: "USER" | "ADMIN";
  } | null>(null);
  const { totalItems, isHydrated } = useCart();
  const wishlistCount = useWishlistStore((s) => s.productIds.length);
  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        setUser(data?.user || null);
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
            <Link
              href={l.href}
              style={
                l.href === "/admin"
                  ? { color: "#2563eb", fontWeight: 700 }
                  : undefined
              }
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="navbar-actions">
        {user?.role === "ADMIN" && (
          <Link href="/admin" className="btn btn-primary">
            Admin Panel
          </Link>
        )}
        <Link
          href="/cart"
          className="btn"
          style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
        >
          <span>Cart</span>
          {isHydrated && totalItems > 0 && (
            <span className="nav-badge">{totalItems}</span>
          )}
        </Link>

        {user ? (
          <>
            <Link href="/wishlist" className="btn">
              Wishlist{wishlistHydrated && wishlistCount > 0 ? ` (${wishlistCount})` : ""}
            </Link>
            <Link href="/orders" className="btn">
              My Orders
            </Link>
            <Link href="/account" className="btn">
              {user.name?.split(" ")[0] || "Account"}
            </Link>
            <LogoutButton />
          </>
        ) : (
          <>
            <Link href="/login" className="btn">
              Log In
            </Link>
            <Link href="/register" className="btn btn-primary">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
