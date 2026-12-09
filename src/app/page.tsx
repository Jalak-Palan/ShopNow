import Link from "next/link";

const features = [
  { title: "Free Shipping",   desc: "On orders over $50" },
  { title: "Secure Payment",  desc: "100% safe checkout" },
  { title: "Easy Returns",    desc: "30-day return policy" },
  { title: "24/7 Support",    desc: "Always here to help" },
];

const categories = [
  { name: "Smartphones", slug: "smartphones" },
  { name: "Laptops",     slug: "laptops" },
  { name: "Fragrances",  slug: "fragrances" },
  { name: "Skincare",    slug: "skincare" },
  { name: "Groceries",   slug: "groceries" },
  { name: "Furniture",   slug: "furniture" },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <div className="hero">
        <h1>Find Products You Love</h1>
        <p>Shop electronics, fashion, beauty, and more — all in one place.</p>
        <div className="hero-actions">
          <Link href="/product"    className="btn btn-primary">Shop Now</Link>
          <Link href="/categories" className="btn">Browse Categories</Link>
        </div>
      </div>

      {/* Features */}
      <div className="section">
        <div className="features-grid">
          {features.map((f) => (
            <div key={f.title} className="feature-card">
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="section" style={{ paddingTop: 0 }}>
        <p className="section-title">Shop by Category</p>
        <div className="category-grid">
          {categories.map((c) => (
            <Link key={c.slug} href={`/product/${c.slug}`} className="category-card">
              {c.name}
            </Link>
          ))}
        </div>
        <Link href="/categories" className="btn">View All Categories</Link>
      </div>

      {/* Newsletter */}
      <div className="section" style={{ paddingTop: 0 }}>
        <div className="newsletter">
          <h2>Stay in the loop</h2>
          <p>Get the latest deals and new arrivals directly in your inbox.</p>
          <form className="newsletter-form">
            <input type="email" placeholder="Your email address" />
            <button type="submit" className="btn btn-primary">Subscribe</button>
          </form>
        </div>
      </div>
    </>
  );
}
