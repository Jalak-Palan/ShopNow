"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCart } from "@/context/CartContext";

export default function LogoutButton({ className = "btn" }: { className?: string }) {
  const router = useRouter();
  const { refreshSessionAndCart } = useCart();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    try {
      setLoading(true);
      await fetch("/api/auth/logout", { method: "POST" });
      // Clear only local guest/cache store; DB cart stays saved for next login
      useCartStore.getState().clearCart();
      useWishlistStore.getState().clear();
      await refreshSessionAndCart();
      router.push("/login");
      router.refresh();
    } catch {
      // Ignore
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className={className}
      style={{
        backgroundColor: "#ef4444",
        color: "#ffffff",
        borderColor: "#ef4444",
        cursor: loading ? "wait" : "pointer",
      }}
    >
      {loading ? "Logging out..." : "Logout"}
    </button>
  );
}
