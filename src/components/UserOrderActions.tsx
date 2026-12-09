"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  cancelOrderByUserAction,
  requestReturnByUserAction,
} from "@/actions/order.actions";

export default function UserOrderActions({
  orderId,
  canCancel,
  canReturn,
}: {
  orderId: string;
  canCancel: boolean;
  canReturn: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"cancel" | "return" | null>(null);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!canCancel && !canReturn) {
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!mode) return;

    const label = mode === "cancel" ? "cancel this order" : "request a return";
    if (!confirm(`Are you sure you want to ${label}?`)) return;

    setLoading(true);
    setError("");

    const res =
      mode === "cancel"
        ? await cancelOrderByUserAction(orderId, reason)
        : await requestReturnByUserAction(orderId, reason);

    setLoading(false);
    if (!res.success) {
      setError(res.error || "Action failed.");
      return;
    }

    setMode(null);
    setReason("");
    router.refresh();
  }

  return (
    <div style={{ marginTop: "20px" }}>
      {error && <div className="auth-error">{error}</div>}

      {!mode ? (
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {canCancel && (
            <button
              type="button"
              onClick={() => setMode("cancel")}
              className="btn btn-danger"
            >
              Cancel Order
            </button>
          )}
          {canReturn && (
            <button
              type="button"
              onClick={() => setMode("return")}
              className="btn"
              style={{ borderColor: "#ea580c", color: "#c2410c" }}
            >
              Request Return
            </button>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          style={{
            background: "#f9fafb",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "16px",
          }}
        >
          <p style={{ fontWeight: 700, marginBottom: "8px" }}>
            {mode === "cancel"
              ? "Please provide a reason for cancelling:"
              : "Please provide a reason for returning:"}
          </p>
          <div className="form-group">
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter reason (min 3 characters)..."
              required
            />
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button type="submit" className="btn btn-danger" disabled={loading}>
              {loading
                ? "Submitting..."
                : mode === "cancel"
                  ? "Confirm Cancel"
                  : "Submit Return Request"}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setMode(null);
                setError("");
              }}
            >
              Back
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
