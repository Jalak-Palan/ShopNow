"use client";

import Link from "next/link";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCart } from "@/context/CartContext";
import AddToCartButton from "@/components/AddToCartButton";

export interface WishlistProductDTO {
  _id: string;
  name: string;
  price: number;
  category: string;
  brand: string;
  images: string[];
  variants: { name: string; options: string[] }[];
  stock: number;
}

export default function WishlistClient({
  allProducts,
}: {
  allProducts: WishlistProductDTO[];
}) {
  const { toggleWishlist } = useCart();
  const productIds = useWishlistStore((s) => s.productIds);
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);

  if (!hasHydrated) {
    return <div className="empty-box">Loading wishlist...</div>;
  }

  const savedProducts = allProducts.filter((p) => productIds.includes(p._id));

  if (savedProducts.length === 0) {
    return (
      <div className="empty-box">
        <h2 style={{ marginBottom: "8px" }}>Your wishlist is empty</h2>
        <p style={{ color: "#6b7280", marginBottom: "16px" }}>
          Save products you love so you can find them quickly later.
        </p>
        <Link href="/products" className="btn btn-primary">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {savedProducts.map((p) => {
        const image = p.images[0] || "/file.svg";
        const defaultVariant = p.variants?.[0]?.options?.[0] || "Standard";
        return (
          <div key={p._id} className="product-card">
            <Link href={`/products/${p._id}`} className="product-card-link">
              <img src={image} alt={p.name} />
              <div className="product-card-body">
                <p className="cat-label">
                  {p.category.replace(/-/g, " ")} · {p.brand}
                </p>
                <h2>{p.name}</h2>
                <div className="price-row">
                  <span className="price">${p.price.toFixed(2)}</span>
                  <span style={{ fontSize: "12px", color: p.stock > 0 ? "#15803d" : "#dc2626" }}>
                    {p.stock > 0 ? "In Stock" : "Out of Stock"}
                  </span>
                </div>
              </div>
            </Link>

            <div className="product-card-actions" style={{ display: "flex", gap: "8px" }}>
              <div style={{ flex: 1 }}>
                <AddToCartButton
                  product={{
                    productId: p._id,
                    name: p.name,
                    price: p.price,
                    image,
                    variant: defaultVariant,
                    stock: p.stock,
                  }}
                  fullWidth
                />
              </div>
              <button
                type="button"
                onClick={() => toggleWishlist(p._id)}
                className="btn btn-danger"
                style={{ fontSize: "12px", padding: "6px 10px" }}
              >
                Remove
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
