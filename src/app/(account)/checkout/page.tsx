import { requireUser } from "@/lib/auth/session";
import CheckoutFormClient from "@/components/CheckoutFormClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout – ShopNow",
};

export default async function CheckoutPage() {
  const session = await requireUser("/checkout");

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "24px" }}>
        <h1>Checkout</h1>
        <p>Complete your Cash on Delivery order</p>
      </div>

      <div className="section" style={{ paddingTop: 0 }}>
        <CheckoutFormClient defaultName={session.name} />
      </div>
    </div>
  );
}
