export const FREE_SHIPPING_THRESHOLD = 50;
export const STANDARD_SHIPPING_FEE = 9.99;
export const TAX_RATE = 0.08;

export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateOrderTotals(
  items: { price: number; quantity: number }[]
): {
  subtotal: number;
  shippingFee: number;
  tax: number;
  total: number;
} {
  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  );
  if (items.length === 0 || subtotal <= 0) {
    return { subtotal: 0, shippingFee: 0, tax: 0, total: 0 };
  }
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const tax = roundCurrency(subtotal * TAX_RATE);
  const total = roundCurrency(subtotal + shippingFee + tax);
  return { subtotal, shippingFee, tax, total };
}
