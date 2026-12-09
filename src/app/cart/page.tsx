"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";

export default function CartPage() {
  const router = useRouter();
  const {
    items,
    totalItems,
    subtotal,
    shippingFee,
    tax,
    total,
    isHydrated,
    isAuthenticated,
    increase,
    decrease,
    remove,
    clearCart,
  } = useCart();

  function handleCheckoutClick() {
    if (isAuthenticated) {
      router.push("/checkout");
    } else {
      router.push("/login?callbackUrl=%2Fcheckout");
    }
  }

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "24px" }}>
        <h1>Shopping Cart</h1>
        <p>
          {isHydrated
            ? `${totalItems} ${totalItems === 1 ? "item" : "items"} in your cart`
            : "Loading your cart..."}
        </p>
      </div>

      <div className="section" style={{ paddingTop: 0 }}>
        {!isHydrated ? (
          <div className="empty-box">Loading cart...</div>
        ) : items.length === 0 ? (
          <div className="empty-box">
            <h2 style={{ marginBottom: "8px" }}>Your cart is empty</h2>
            <p style={{ color: "#6b7280", marginBottom: "18px" }}>
              Browse products and add items to your cart to get started.
            </p>
            <Link href="/products" className="btn btn-primary">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="cart-grid">
            <div className="cart-panel">
              <div className="cart-panel-head">
                <h2>Cart Items ({totalItems})</h2>
                <button
                  type="button"
                  onClick={clearCart}
                  className="btn"
                  style={{ fontSize: "13px", padding: "5px 12px" }}
                >
                  Clear Cart
                </button>
              </div>

              {items.map((item) => {
                const maxReached =
                  typeof item.stock === "number" && item.quantity >= item.stock;
                return (
                  <div
                    key={`${item.productId}-${item.variant}`}
                    className="cart-row"
                  >
                    <img
                      src={item.image || "/file.svg"}
                      alt={item.name}
                      className="cart-thumb"
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Link
                        href={`/products/${item.productId}`}
                        style={{
                          fontWeight: 700,
                          color: "#111827",
                          fontSize: "15px",
                          display: "block",
                        }}
                      >
                        {item.name}
                      </Link>
                      <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "2px" }}>
                        Variant: {item.variant || "Standard"} · Unit: $
                        {item.price.toFixed(2)}
                      </p>
                    </div>

                    <div className="qty-controls">
                      <button
                        type="button"
                        onClick={() => decrease(item.productId, item.variant)}
                        disabled={item.quantity <= 1}
                        aria-label="Decrease quantity"
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => increase(item.productId, item.variant)}
                        disabled={maxReached}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <div style={{ minWidth: "85px", textAlign: "right", fontWeight: 700 }}>
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>

                    <button
                      type="button"
                      onClick={() => remove(item.productId, item.variant)}
                      className="btn btn-danger"
                      style={{ fontSize: "12px", padding: "5px 10px" }}
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
            </div>

            <aside className="cart-summary-card">
              <h2 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "16px" }}>
                Order Summary
              </h2>

              <div className="summary-line">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="summary-line">
                <span>Shipping Fee</span>
                <span>
                  {shippingFee === 0 ? "Free" : `$${shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div className="summary-line">
                <span>Estimated Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>

              <div className="summary-total">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>

              {subtotal > 0 && subtotal < FREE_SHIPPING_THRESHOLD && (
                <p style={{ fontSize: "12px", color: "#6b7280", marginTop: "10px" }}>
                  Add ${(FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2)} more for
                  free shipping.
                </p>
              )}

              <button
                type="button"
                onClick={handleCheckoutClick}
                className="btn btn-primary"
                style={{ width: "100%", marginTop: "16px", padding: "10px 16px" }}
              >
                {isAuthenticated
                  ? "Proceed to Checkout"
                  : "Log In to Checkout"}
              </button>

              <Link
                href="/products"
                className="btn"
                style={{
                  width: "100%",
                  marginTop: "10px",
                  textAlign: "center",
                }}
              >
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
