export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type OrderRole = "USER" | "ADMIN";

export const RETURN_WINDOW_DAYS = 7;

export const TERMINAL_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
]);

export const REASON_REQUIRED_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
]);

export const STOCK_RESTORE_STATUSES: ReadonlySet<OrderStatus> = new Set([
  "CANCELLED",
  "REJECTED",
  "RETURNED",
]);

export const ALLOWED_TRANSITIONS: Record<
  OrderStatus,
  Partial<Record<OrderStatus, readonly OrderRole[]>>
> = {
  PENDING: {
    CONFIRMED: ["ADMIN"],
    REJECTED: ["ADMIN"],
    CANCELLED: ["USER", "ADMIN"],
  },
  CONFIRMED: {
    SHIPPED: ["ADMIN"],
    REJECTED: ["ADMIN"],
    CANCELLED: ["USER", "ADMIN"],
  },
  SHIPPED: {
    DELIVERED: ["ADMIN"],
  },
  DELIVERED: {
    RETURN_REQUESTED: ["USER"],
  },
  CANCELLED: {},
  REJECTED: {},
  RETURN_REQUESTED: {
    RETURNED: ["ADMIN"],
    RETURN_REJECTED: ["ADMIN"],
  },
  RETURNED: {},
  RETURN_REJECTED: {},
};

export function isWithinReturnWindow(deliveredAt?: Date | string | null): boolean {
  if (!deliveredAt) return false;
  const deliveredTime = new Date(deliveredAt).getTime();
  if (Number.isNaN(deliveredTime)) return false;
  const maxAgeMs = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return Date.now() - deliveredTime <= maxAgeMs;
}

export function isValidTransition(
  from: OrderStatus,
  to: OrderStatus,
  role: OrderRole,
  deliveredAt?: Date | string | null
): { valid: boolean; error?: string } {
  if (TERMINAL_STATUSES.has(from)) {
    return { valid: false, error: `Order is already in terminal status ${from}.` };
  }

  const allowedRoles = ALLOWED_TRANSITIONS[from]?.[to];
  if (!allowedRoles || !allowedRoles.includes(role)) {
    return {
      valid: false,
      error: `Transition from ${from} to ${to} is not allowed for ${role}.`,
    };
  }

  if (from === "DELIVERED" && to === "RETURN_REQUESTED" && !isWithinReturnWindow(deliveredAt)) {
    return {
      valid: false,
      error: `Return window of ${RETURN_WINDOW_DAYS} days after delivery has expired.`,
    };
  }

  return { valid: true };
}

export function getAllowedTransitions(
  from: OrderStatus,
  role: OrderRole,
  deliveredAt?: Date | string | null
): OrderStatus[] {
  const transitions = ALLOWED_TRANSITIONS[from] || {};
  return (Object.keys(transitions) as OrderStatus[]).filter(
    (to) => isValidTransition(from, to, role, deliveredAt).valid
  );
}

export function requiresReason(status: OrderStatus): boolean {
  return REASON_REQUIRED_STATUSES.has(status);
}

export function restoresStock(status: OrderStatus): boolean {
  return STOCK_RESTORE_STATUSES.has(status);
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    actionLabel: string;
    bg: string;
    color: string;
    border: string;
    buttonClass: string;
  }
> = {
  PENDING: {
    label: "Pending",
    actionLabel: "Pending",
    bg: "#fef3c7",
    color: "#92400e",
    border: "#fcd34d",
    buttonClass: "btn",
  },
  CONFIRMED: {
    label: "Confirmed",
    actionLabel: "Confirm Order",
    bg: "#dbeafe",
    color: "#1e40af",
    border: "#93c5fd",
    buttonClass: "btn btn-primary",
  },
  SHIPPED: {
    label: "Shipped",
    actionLabel: "Mark Shipped",
    bg: "#e0e7ff",
    color: "#3730a3",
    border: "#a5b4fc",
    buttonClass: "btn btn-primary",
  },
  DELIVERED: {
    label: "Delivered",
    actionLabel: "Mark Delivered",
    bg: "#dcfce7",
    color: "#166534",
    border: "#86efac",
    buttonClass: "btn btn-success",
  },
  CANCELLED: {
    label: "Cancelled",
    actionLabel: "Cancel Order",
    bg: "#f3f4f6",
    color: "#374151",
    border: "#d1d5db",
    buttonClass: "btn btn-danger",
  },
  REJECTED: {
    label: "Rejected",
    actionLabel: "Reject Order",
    bg: "#fee2e2",
    color: "#991b1b",
    border: "#fca5a5",
    buttonClass: "btn btn-danger",
  },
  RETURN_REQUESTED: {
    label: "Return Requested",
    actionLabel: "Request Return",
    bg: "#ffedd5",
    color: "#9a3412",
    border: "#fdba74",
    buttonClass: "btn",
  },
  RETURNED: {
    label: "Returned",
    actionLabel: "Approve Return",
    bg: "#f3e8ff",
    color: "#6b21a8",
    border: "#d8b4fe",
    buttonClass: "btn btn-primary",
  },
  RETURN_REJECTED: {
    label: "Return Rejected",
    actionLabel: "Reject Return",
    bg: "#fee2e2",
    color: "#991b1b",
    border: "#fca5a5",
    buttonClass: "btn btn-danger",
  },
};
