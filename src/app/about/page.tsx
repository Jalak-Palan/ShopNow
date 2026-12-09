import Link from "next/link";

export const metadata = {
  title: "About Us – ShopNow",
};

export default function AboutPage() {
  return (
    <div>
      <div className="page-header" style={{ marginBottom: "24px" }}>
        <h1>About ShopNow</h1>
        <p>Built for simple, transparent online shopping with Cash on Delivery</p>
      </div>

      <div className="section" style={{ maxWidth: "820px", paddingTop: 0 }}>
        <div className="card-box">
          <h2 style={{ marginBottom: "10px" }}>Why Shop with Us</h2>
          <p style={{ color: "#4b5563", marginBottom: "16px" }}>
            ShopNow brings curated smartphones, laptops, fragrances, home
            furniture, fashion, and groceries into one streamlined storefront.
            Every order supports Cash on Delivery, real-time stock tracking, full
            status history timelines, and a 7-day post-delivery return window.
          </p>
          <div style={{ display: "flex", gap: "10px" }}>
            <Link href="/products" className="btn btn-primary">
              Browse Products
            </Link>
            <Link href="/contact" className="btn">
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
