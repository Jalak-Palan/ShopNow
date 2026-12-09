import { ORDER_STATUS_META, type OrderStatus } from "@/lib/order-status";

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const meta = ORDER_STATUS_META[status] || ORDER_STATUS_META.PENDING;

  return (
    <span
      className="status-badge"
      style={{
        backgroundColor: meta.bg,
        color: meta.color,
        borderColor: meta.border,
      }}
    >
      {meta.label}
    </span>
  );
}
