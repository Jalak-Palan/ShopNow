import Link from "next/link";
import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import Product from "@/models/product";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

function formatSlug(slug: string) {
  return slug
    .split("-")
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
    .join(" ");
}

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  if (!slug || slug.length === 0 || slug.length > 2) return notFound();

  const [category, subcategory] = slug;

  await connectToDatabase();
  await ensureSeeded();

  const query: Record<string, unknown> = { isActive: true, category };
  if (subcategory) query.subcategory = subcategory;

  const products = await Product.find(query).sort({ createdAt: -1 }).lean();

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "24px" }}>
        <h1>
          {formatSlug(category)}
          {subcategory ? ` / ${formatSlug(subcategory)}` : ""}
        </h1>
        <p>
          {products.length} {products.length === 1 ? "product" : "products"} found
        </p>
      </div>

      <div className="section" style={{ paddingTop: 0 }}>
        <div style={{ marginBottom: "20px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <Link href="/categories" className="btn">
            All Categories
          </Link>
          {subcategory && (
            <Link href={`/categories/${category}`} className="btn">
              All {formatSlug(category)}
            </Link>
          )}
        </div>

        {products.length === 0 ? (
          <div className="empty-box">
            <p style={{ color: "#6b7280", marginBottom: "14px" }}>
              No active products in this category yet.
            </p>
            <Link href="/products" className="btn btn-primary">
              Browse All Products
            </Link>
          </div>
        ) : (
          <div className="product-grid">
            {products.map((p) => (
              <ProductCard
                key={String(p._id)}
                product={{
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
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
