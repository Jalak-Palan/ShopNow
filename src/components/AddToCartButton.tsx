"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";

interface AddToCartButtonProps {
  product: {
    productId: string;
    name: string;
    price: number;
    image: string;
    variant?: string;
    stock?: number;
  };
  showQuantitySelector?: boolean;
  fullWidth?: boolean;
}

export default function AddToCartButton({
  product,
  showQuantitySelector = false,
  fullWidth = false,
}: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const isOutOfStock = typeof product.stock === "number" && product.stock <= 0;

  function handleAdd() {
    if (isOutOfStock) return;
    addItem({
      productId: product.productId,
      name: product.name,
      price: product.price,
      image: product.image,
      variant: product.variant || "Standard",
      stock: product.stock,
      quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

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
              setQuantity((q) =>
                typeof product.stock === "number"
                  ? Math.min(product.stock, q + 1)
                  : q + 1
              )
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
        {isOutOfStock ? "Out of Stock" : added ? "Added to Cart" : "Add to Cart"}
      </button>
    </div>
  );
}
