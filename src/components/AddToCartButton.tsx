"use client";

import { useEffect, useRef, useState } from "react";
import { useCart, type NewCartItem } from "@/context/CartContext";

type AddToCartButtonProps = {
  product: NewCartItem;
  showQuantitySelector?: boolean;
  maxStock?: number;
  fullWidth?: boolean;
};

export default function AddToCartButton({
  product,
  showQuantitySelector = false,
  maxStock,
  fullWidth = false,
}: AddToCartButtonProps) {
  const { items, addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const isOutOfStock = maxStock !== undefined && maxStock <= 0;
  const existingItem = items.find((entry) => String(entry.id) === String(product.id));
  const inCartCount = existingItem?.quantity ?? 0;

  const handleAdd = () => {
    if (isOutOfStock) return;
    addItem(product, showQuantitySelector ? quantity : 1);
    setAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        width: fullWidth ? "100%" : "auto",
      }}
    >
      {showQuantitySelector && !isOutOfStock && (
        <div className="qty-controls" aria-label="Select quantity">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
          >
            -
          </button>
          <span>{quantity}</span>
          <button
            type="button"
            onClick={() =>
              setQuantity((q) => (maxStock !== undefined ? Math.min(maxStock, q + 1) : q + 1))
            }
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={handleAdd}
        disabled={isOutOfStock}
        className="btn btn-primary"
        style={{
          width: fullWidth ? "100%" : "auto",
          opacity: isOutOfStock ? 0.55 : 1,
          cursor: isOutOfStock ? "not-allowed" : "pointer",
          background: added ? "#16a34a" : undefined,
          borderColor: added ? "#16a34a" : undefined,
        }}
      >
        {isOutOfStock
          ? "Out of Stock"
          : added
          ? "Added to Cart"
          : inCartCount > 0
          ? `Add to Cart (${inCartCount})`
          : "Add to Cart"}
      </button>
    </div>
  );
}