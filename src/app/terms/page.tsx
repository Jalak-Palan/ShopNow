export const metadata = {
  title: "Terms & Policies – ShopNow",
};

export default function TermsPage() {
  return (
    <div>
      <div className="page-header" style={{ marginBottom: "24px" }}>
        <h1>Terms &amp; Policies</h1>
        <p>Shipping, Cash on Delivery, cancellation, and 7-day return policy</p>
      </div>

      <div className="section" style={{ maxWidth: "820px", paddingTop: 0 }}>
        <div className="card-box" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div>
            <h3>1. Payment Method</h3>
            <p style={{ color: "#4b5563", fontSize: "14px" }}>
              All ShopNow orders are fulfilled via Cash on Delivery (COD). Payment
              is collected when your order is delivered.
            </p>
          </div>
          <div>
            <h3>2. Order Cancellation</h3>
            <p style={{ color: "#4b5563", fontSize: "14px" }}>
              Orders can be cancelled while in Pending or Confirmed status. Once an
              order has shipped, cancellation is no longer available.
            </p>
          </div>
          <div>
            <h3>3. 7-Day Returns</h3>
            <p style={{ color: "#4b5563", fontSize: "14px" }}>
              You may request a return within 7 days of delivery with a brief
              reason. Approved returns restore inventory and issue a refund entry.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
