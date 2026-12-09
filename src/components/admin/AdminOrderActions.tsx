"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ORDER_STATUS_META,
  requiresReason,
  type OrderStatus,
} from "@/lib/order-status";
import { updateOrderStatusByAdminAction } from "@/actions/order.actions";

export default function AdminOrderActions({
  orderId,
  allowedNextStatuses,
}: {
  orderId: string;
  allowedNextStatuses: OrderStatus[];
}) {
  const router = useRouter();
  const [pendingTarget, setPendingTarget] = useState<OrderStatus | null>(null);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (allowedNextStatuses.length === 0) {
    return (
      <p style={{ fontSize: "13px", color: "#6b7280", marginTop: "14px" }}>
        This order is in a terminal state. No further transitions are allowed.
      </p>
    );
  }

  async function executeTransition(targetStatus: OrderStatus, reasonText = "") {
    setLoading(true);
    setError("");
    const res = await updateOrderStatusByAdminAction(
      orderId,
      targetStatus,
      reasonText
    );
    setLoading(false);

    if (!res.success) {
      setError(res.error || "Failed to update order status.");
      return;
    }

    setPendingTarget(null);
    setReason("");
    router.refresh();
  }

  function handleActionClick(target: OrderStatus) {
    setError("");
    if (requiresReason(target)) {
      setPendingTarget(target);
      return;
    }
    if (!confirm(`Confirm status change to "${ORDER_STATUS_META[target].label}"?`)) {
      return;
    }
    void executeTransition(target);
  }

  return (
    <div style={{ marginTop: "18px" }}>
      <h3 style={{ fontSize: "15px", marginBottom: "10px" }}>
        Allowed Order Actions
      </h3>

      {error && <div className="auth-error">{error}</div>}

      {!pendingTarget ? (
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {allowedNextStatuses.map((status) => {
            const meta = ORDER_STATUS_META[status];
            return (
              <button
                key={status}
                type="button"
                disabled={loading}
                onClick={() => handleActionClick(status)}
                className={meta.buttonClass}
              >
                {meta.actionLabel}
              </button>
            );
          })}
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!confirm(`Confirm "${ORDER_STATUS_META[pendingTarget].actionLabel}"?`)) {
              return;
            }
            void executeTransition(pendingTarget, reason);
          }}
          style={{
            background: "#f9fafb",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "14px",
          }}
        >
          <p style={{ fontWeight: 700, fontSize: "14px", marginBottom: "8px" }}>
            Reason required for: {ORDER_STATUS_META[pendingTarget].actionLabel}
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
            <button
              type="submit"
              disabled={loading}
              className={ORDER_STATUS_META[pendingTarget].buttonClass}
            >
              {loading ? "Updating..." : "Confirm"}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setPendingTarget(null);
                setReason("");
                setError("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
