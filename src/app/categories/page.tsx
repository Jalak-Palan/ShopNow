import Link from "next/link";
import { connectToDatabase } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import Product from "@/models/product";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Categories – ShopNow",
};

export default async function CategoriesPage() {
  await connectToDatabase();
  await ensureSeeded();

  const categoryStats = await Product.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
        subcategories: { $addToSet: "$subcategory" },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "24px" }}>
        <h1>All Categories</h1>
        <p>Browse our curated storefront categories and subcategories</p>
      </div>
      <div className="section" style={{ paddingTop: 0 }}>
        <div className="cat-list-grid">
          {categoryStats.map((cat) => {
            const slug = String(cat._id);
            const name = slug
              .split("-")
              .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
              .join(" ");
            return (
              <div key={slug} className="cat-list-card" style={{ flexDirection: "column", alignItems: "flex-start", gap: "8px" }}>
                <Link href={`/categories/${slug}`} style={{ width: "100%" }}>
                  <p className="cat-name">{name}</p>
                  <p className="cat-hint">{cat.count} products</p>
                </Link>
                {Array.isArray(cat.subcategories) && cat.subcategories.length > 0 && (
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "4px" }}>
                    {cat.subcategories.map((sc: string) => (
                      <Link
                        key={sc}
                        href={`/categories/${slug}/${sc}`}
                        style={{
                          fontSize: "12px",
                          background: "#f3f4f6",
                          color: "#374151",
                          padding: "2px 8px",
                          borderRadius: "999px",
                        }}
                      >
                        {sc.replace(/-/g, " ")}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
