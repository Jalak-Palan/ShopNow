"use client";

import { useCart } from "@/context/CartContext";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export default function WishlistButton({
  productId,
  compact = false,
}: {
  productId: string;
  compact?: boolean;
}) {
  const { toggleWishlist } = useCart();
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const productIds = useWishlistStore((s) => s.productIds);

  const wishlisted = hasHydrated && productIds.includes(productId);

  return (
    <button
      type="button"
      onClick={() => toggleWishlist(productId)}
      className="btn"
      aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      style={{
        borderColor: wishlisted ? "#ef4444" : "#d1d5db",
        color: wishlisted ? "#dc2626" : "#374151",
        background: wishlisted ? "#fef2f2" : "#ffffff",
        padding: compact ? "6px 10px" : "7px 14px",
        fontSize: compact ? "13px" : "14px",
      }}
    >
      {wishlisted ? "♥ Saved" : "♡ Wishlist"}
    </button>
  );
}
