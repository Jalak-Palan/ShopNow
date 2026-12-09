"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";

const DEFAULT_THUMBNAIL =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" rx="8" fill="#f3f4f6"/><path d="M24 30h32l-3 24H27l-3-24zm8-4a8 8 0 0 1 16 0" fill="none" stroke="#6b7280" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  );

export default function ItemsPage() {
  const { items, totalItems, subtotal, isHydrated, addItem, increase, decrease, remove, clearCart, checkout } =
    useCart();

  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Custom Item");
  const [quantity, setQuantity] = useState("1");
  const [thumbnail, setThumbnail] = useState("");
  const [formError, setFormError] = useState("");
  const [checkoutSuccess, setCheckoutSuccess] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  const shipping = subtotal >= 50 || items.length === 0 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handleAddCustomItem = (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setCheckoutSuccess(null);

    const trimmedTitle = title.trim();
    const parsedPrice = Number(price);
    const parsedQty = Number(quantity);

    if (!trimmedTitle) {
      setFormError("Please enter an item name.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError("Please enter a valid price greater than 0.");
      return;
    }
    if (!Number.isFinite(parsedQty) || parsedQty < 1) {
      setFormError("Quantity must be at least 1.");
      return;
    }

    addItem(
      {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: trimmedTitle,
        price: Math.round(parsedPrice * 100) / 100,
        category: category.trim() || "Custom Item",
        thumbnail: thumbnail.trim() || DEFAULT_THUMBNAIL,
      },
      Math.floor(parsedQty)
    );

    setTitle("");
    setPrice("");
    setCategory("Custom Item");
    setQuantity("1");
    setThumbnail("");
  };

  const handleCheckout = async () => {
    if (items.length === 0 || checkingOut) return;
    setFormError("");
    setCheckingOut(true);
    try {
      const order = await checkout();
      setCheckoutSuccess(
        `Order #${order.id} placed and saved to MongoDB (Total: $${order.total.toFixed(2)}).`
      );
    } catch (err) {
      setFormError((err as Error).message || "Failed to place order.");
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div style={{ maxWidth: "1000px", margin: "40px auto", padding: "0 20px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "24px",
        }}
      >
        <h1 style={{ fontSize: "24px", fontWeight: 700 }}>
          Your Cart ({isHydrated ? `${totalItems} item${totalItems !== 1 ? "s" : ""}` : "0 items"})
        </h1>
        <div style={{ display: "flex", gap: "10px" }}>
          <Link href="/product" className="btn">
            Browse Products
          </Link>
          {isHydrated && items.length > 0 && (
            <button type="button" onClick={clearCart} className="btn">
              Clear Cart
            </button>
          )}
        </div>
      </div>

      {checkoutSuccess && (
        <div className="auth-success" style={{ marginBottom: "20px" }}>
          {checkoutSuccess}
        </div>
      )}

      {/* ── Add Any Item Form ── */}
      <form
        onSubmit={handleAddCustomItem}
        style={{
          border: "1px solid #e0e0e0",
          borderRadius: "8px",
          padding: "18px 20px",
          marginBottom: "28px",
          background: "#f9fafb",
        }}
      >
        <h2 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "12px" }}>
          Add Any Item to Cart
        </h2>
        {formError && <div className="auth-error">{formError}</div>}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: "12px",
            alignItems: "end",
          }}
        >
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="item-title">Item Name *</label>
            <input
              id="item-title"
              type="text"
              placeholder="e.g. Wireless Mouse"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="item-price">Price ($) *</label>
            <input
              id="item-price"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="29.99"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="item-category">Category</label>
            <input
              id="item-category"
              type="text"
              placeholder="Electronics"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="item-qty">Quantity</label>
            <input
              id="item-qty"
              type="number"
              min="1"
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="item-img">Image URL (optional)</label>
            <input
              id="item-img"
              type="url"
              placeholder="https://..."
              value={thumbnail}
              onChange={(e) => setThumbnail(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ height: "39px" }}>
            Add to Cart
          </button>
        </div>
      </form>

      {/* ── Cart Contents ── */}
      {!isHydrated ? (
        <div style={{ textAlign: "center", padding: "48px 20px", color: "#666" }}>
          Loading cart...
        </div>
      ) : items.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "56px 20px",
            border: "1px solid #e0e0e0",
            borderRadius: "8px",
            background: "#fff",
          }}
        >
          <p style={{ fontSize: "17px", color: "#555", marginBottom: "16px" }}>
            Your cart is empty. Add any item above or browse our store products.
          </p>
          <Link href="/product" className="btn btn-primary">
            Shop Now
          </Link>
        </div>
      ) : (
        <div className="cart-layout" style={{ margin: 0, padding: 0, maxWidth: "100%" }}>
          {/* Left: Cart Items */}
          <div>
            {items.map((item) => (
              <div key={String(item.id)} className="cart-item">
                <img src={item.thumbnail || DEFAULT_THUMBNAIL} alt={item.title} />
                <div className="cart-item-info">
                  <h3>{item.title}</h3>
                  <p className="item-cat">
                    {item.category} &middot; ${item.price.toFixed(2)} each
                  </p>
                  <div className="qty-row">
                    <div className="qty-controls">
                      <button
                        type="button"
                        onClick={() => decrease(item.id)}
                        aria-label={`Decrease quantity of ${item.title}`}
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => increase(item.id)}
                        aria-label={`Increase quantity of ${item.title}`}
                      >
                        +
                      </button>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                      <span style={{ fontSize: "14px", fontWeight: 700, color: "#111" }}>
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                      <button
                        type="button"
                        onClick={() => remove(item.id)}
                        className="remove-btn"
                        title="Remove"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div style={{ marginTop: "12px" }}>
              <Link href="/product" style={{ fontSize: "13px", color: "#2563eb" }}>
                &larr; Continue Shopping
              </Link>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div className="order-summary">
            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div className="summary-row">
              <span>Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>

            <div className="summary-total">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            <button type="button" onClick={handleCheckout} disabled={checkingOut} className="checkout-btn">
              {checkingOut ? "Placing Order..." : "Checkout"}
            </button>

            {shipping > 0 && (
              <p
                style={{
                  marginTop: "12px",
                  fontSize: "12px",
                  color: "#777",
                  textAlign: "center",
                }}
              >
                Add ${(50 - subtotal).toFixed(2)} more for free shipping
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
