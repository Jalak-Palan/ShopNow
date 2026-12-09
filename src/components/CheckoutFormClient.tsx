"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { checkoutSchema, type CheckoutFormValues } from "@/lib/schemas";
import { placeOrderAction } from "@/actions/checkout.actions";
import { useCart } from "@/context/CartContext";
import { useCartStore } from "@/lib/stores/cart.store";

export default function CheckoutFormClient({
  defaultName,
}: {
  defaultName: string;
}) {
  const router = useRouter();
  const { items, subtotal, shippingFee, tax, total, isHydrated } = useCart();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: defaultName,
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  async function onSubmit(values: CheckoutFormValues) {
    setServerError("");
    const result = await placeOrderAction(values);
    if (!result.success || !result.orderId) {
      setServerError(result.error || "Failed to place order.");
      return;
    }

    useCartStore.getState().clearCart();
    router.push(`/orders/${result.orderId}/success`);
    router.refresh();
  }

  if (!isHydrated) {
    return <div className="empty-box">Loading checkout...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="empty-box">
        <h2 style={{ marginBottom: "8px" }}>Your cart is empty</h2>
        <p style={{ color: "#6b7280", marginBottom: "16px" }}>
          Add products to your cart before proceeding to checkout.
        </p>
        <Link href="/products" className="btn btn-primary">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-grid">
      <div className="card-box">
        <h2 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "16px" }}>
          Shipping Address
        </h2>

        {serverError && <div className="auth-error">{serverError}</div>}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <input id="fullName" {...register("fullName")} placeholder="John Doe" />
              {errors.fullName && (
                <p className="field-error">{errors.fullName.message}</p>
              )}
            </div>
            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input id="phone" {...register("phone")} placeholder="+1 555 0199" />
              {errors.phone && (
                <p className="field-error">{errors.phone.message}</p>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="addressLine">Address Line</label>
            <input
              id="addressLine"
              {...register("addressLine")}
              placeholder="123 Main Street, Apt 4B"
            />
            {errors.addressLine && (
              <p className="field-error">{errors.addressLine.message}</p>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="city">City</label>
              <input id="city" {...register("city")} placeholder="New York" />
              {errors.city && (
                <p className="field-error">{errors.city.message}</p>
              )}
            </div>
            <div className="form-group">
              <label htmlFor="state">State</label>
              <input id="state" {...register("state")} placeholder="NY" />
              {errors.state && (
                <p className="field-error">{errors.state.message}</p>
              )}
            </div>
          </div>

          <div className="form-group" style={{ maxWidth: "240px" }}>
            <label htmlFor="pincode">PIN / Postal Code</label>
            <input id="pincode" {...register("pincode")} placeholder="10001" />
            {errors.pincode && (
              <p className="field-error">{errors.pincode.message}</p>
            )}
          </div>

          <div
            style={{
              background: "#f0fdf4",
              border: "1px solid #bbf7d0",
              borderRadius: "8px",
              padding: "12px 14px",
              marginBottom: "18px",
              fontSize: "14px",
              color: "#166534",
            }}
          >
            <strong>Payment Method:</strong> Cash on Delivery (COD) — pay when
            your order arrives.
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary"
            style={{ width: "100%", padding: "11px 16px" }}
          >
            {isSubmitting ? "Placing Order..." : "Place Order (Cash on Delivery)"}
          </button>
        </form>
      </div>

      <aside className="cart-summary-card">
        <h2 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "14px" }}>
          Order Summary
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "14px" }}>
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.variant}`}
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "10px",
                fontSize: "13px",
              }}
            >
              <span>
                {item.name} ({item.variant}) × {item.quantity}
              </span>
              <strong>${(item.price * item.quantity).toFixed(2)}</strong>
            </div>
          ))}
        </div>

        <hr style={{ border: "none", borderTop: "1px solid #e5e7eb", margin: "12px 0" }} />

        <div className="summary-line">
          <span>Subtotal</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        <div className="summary-line">
          <span>Shipping Fee</span>
          <span>{shippingFee === 0 ? "Free" : `$${shippingFee.toFixed(2)}`}</span>
        </div>
        <div className="summary-line">
          <span>Estimated Tax (8%)</span>
          <span>${tax.toFixed(2)}</span>
        </div>
        <div className="summary-total">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
      </aside>
    </div>
  );
}
