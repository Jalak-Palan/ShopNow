"use client";

import { useState } from "react";
import AddToCartButton from "@/components/AddToCartButton";
import WishlistButton from "@/components/WishlistButton";

interface ProductDetailClientProps {
  product: {
    _id: string;
    name: string;
    price: number;
    category: string;
    subcategory: string;
    brand: string;
    description: string;
    images: string[];
    variants: { name: string; options: string[] }[];
    stock: number;
    rating: number;
    numReviews: number;
  };
}

export default function ProductDetailClient({ product }: ProductDetailClientProps) {
  const [selectedImage, setSelectedImage] = useState(
    product.images[0] || "/file.svg"
  );
  const firstVariantGroup = product.variants[0];
  const [selectedVariant, setSelectedVariant] = useState(
    firstVariantGroup?.options?.[0] || "Standard"
  );

  return (
    <div className="detail-grid">
      <div>
        <img
          src={selectedImage}
          alt={product.name}
          className="detail-img"
        />
        {product.images.length > 1 && (
          <div style={{ display: "flex", gap: "10px", marginTop: "12px", flexWrap: "wrap" }}>
            {product.images.map((img, i) => (
              <button
                key={`${img}-${i}`}
                type="button"
                onClick={() => setSelectedImage(img)}
                style={{
                  border:
                    selectedImage === img
                      ? "2px solid #2563eb"
                      : "1px solid #d1d5db",
                  borderRadius: "6px",
                  padding: "2px",
                  background: "#fff",
                  cursor: "pointer",
                }}
              >
                <img
                  src={img}
                  alt={`${product.name} thumbnail ${i + 1}`}
                  style={{ width: "64px", height: "64px", objectFit: "cover", borderRadius: "4px" }}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="detail-info">
        <p className="cat-label" style={{ marginBottom: "6px" }}>
          {product.category.replace(/-/g, " ")} / {product.subcategory.replace(/-/g, " ")}
        </p>
        <h1>{product.name}</h1>
        <p style={{ fontSize: "14px", color: "#6b7280", marginBottom: "10px" }}>
          Brand: <strong>{product.brand}</strong> · ★ {product.rating.toFixed(1)} ({product.numReviews} reviews)
        </p>

        <p className="detail-price">${product.price.toFixed(2)}</p>

        <p
          style={{
            fontSize: "14px",
            fontWeight: 600,
            marginBottom: "16px",
            color: product.stock > 0 ? "#15803d" : "#dc2626",
          }}
        >
          {product.stock > 5
            ? `In Stock (${product.stock} available)`
            : product.stock > 0
              ? `Low Stock: Only ${product.stock} left`
              : "Out of Stock"}
        </p>

        <p className="detail-desc">{product.description}</p>

        {firstVariantGroup && firstVariantGroup.options.length > 0 && (
          <div style={{ marginBottom: "20px" }}>
            <p style={{ fontSize: "13px", fontWeight: 700, marginBottom: "8px", color: "#374151" }}>
              {firstVariantGroup.name}: {selectedVariant}
            </p>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {firstVariantGroup.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedVariant(opt)}
                  className={selectedVariant === opt ? "btn btn-primary" : "btn"}
                  style={{ fontSize: "13px", padding: "5px 12px" }}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="detail-actions" style={{ alignItems: "center", flexWrap: "wrap" }}>
          <AddToCartButton
            product={{
              productId: product._id,
              name: product.name,
              price: product.price,
              image: product.images[0] || "/file.svg",
              variant: selectedVariant,
              stock: product.stock,
            }}
            showQuantitySelector
          />
          <WishlistButton productId={product._id} />
        </div>
      </div>
    </div>
  );
}
