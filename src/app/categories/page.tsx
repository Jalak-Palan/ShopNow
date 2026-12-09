import Link from "next/link";
import { notFound } from "next/navigation";

export const metadata = {
  title: "Categories – ShopNow",
};

export default async function CategoriesPage() {
  const res = await fetch("https://dummyjson.com/products/category-list");
  if (!res.ok) return notFound();
  const categories: string[] = await res.json();

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "24px" }}>
        <h1>All Categories</h1>
        <p>Browse our product categories</p>
      </div>
      <div className="section" style={{ paddingTop: 0 }}>
        <div className="cat-list-grid">
          {categories.map((slug) => {
            const name = slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
            return (
              <Link key={slug} href={`/product/${slug}`} className="cat-list-card">
                <div>
                  <p className="cat-name">{name}</p>
                  <p className="cat-hint">View products</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
