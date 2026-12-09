import Link from "next/link";
import { connectToDatabase } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import Product from "@/models/product";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

const features = [
  { title: "Free Shipping", desc: "On orders over $50" },
  { title: "Cash on Delivery", desc: "Pay safely when delivered" },
  { title: "7-Day Returns", desc: "Hassle-free return requests" },
  { title: "24/7 Support", desc: "Always here to help" },
];

export default async function HomePage() {
  await connectToDatabase();
  await ensureSeeded();

  const [featured, newArrivals, categories] = await Promise.all([
    Product.find({ isActive: true, isFeatured: true })
      .sort({ createdAt: -1 })
      .limit(4)
      .lean(),
    Product.find({ isActive: true }).sort({ createdAt: -1 }).limit(8).lean(),
    Product.distinct("category", { isActive: true }),
  ]);

  const serialize = (p: (typeof newArrivals)[number]) => ({
    _id: String(p._id),
    name: p.name,
    price: p.price,
    category: p.category,
    brand: p.brand,
    images: p.images,
    variants: p.variants,
    stock: p.stock,
    rating: p.rating,
    numReviews: p.numReviews,
  });

  return (
    <>
      <div className="hero">
        <h1>Find Products You Love</h1>
        <p>
          Shop smartphones, laptops, fragrances, furniture, fashion, and more
          with fast Cash on Delivery.
        </p>
        <div className="hero-actions">
          <Link href="/products" className="btn btn-primary">
            Shop Now
          </Link>
          <Link href="/categories" className="btn">
            Browse Categories
          </Link>
        </div>
      </div>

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

      {featured.length > 0 && (
        <div className="section" style={{ paddingTop: 0 }}>
          <div className="section-head-row">
            <p className="section-title" style={{ marginBottom: 0 }}>
              Featured Products
            </p>
            <Link href="/products" className="btn">
              View All
            </Link>
          </div>
          <div className="product-grid" style={{ marginTop: "16px" }}>
            {featured.map((p) => (
              <ProductCard key={String(p._id)} product={serialize(p)} />
            ))}
          </div>
        </div>
      )}

      <div className="section" style={{ paddingTop: 0 }}>
        <p className="section-title">Shop by Category</p>
        <div className="category-grid">
          {categories.sort().map((slug) => (
            <Link
              key={slug}
              href={`/categories/${slug}`}
              className="category-card"
            >
              {slug
                .split("-")
                .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
                .join(" ")}
            </Link>
          ))}
        </div>
        <Link href="/categories" className="btn">
          View All Categories
        </Link>
      </div>

      {newArrivals.length > 0 && (
        <div className="section" style={{ paddingTop: 0 }}>
          <div className="section-head-row">
            <p className="section-title" style={{ marginBottom: 0 }}>
              New Arrivals
            </p>
            <Link href="/products?sort=newest" className="btn">
              Explore Catalog
            </Link>
          </div>
          <div className="product-grid" style={{ marginTop: "16px" }}>
            {newArrivals.map((p) => (
              <ProductCard key={String(p._id)} product={serialize(p)} />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
