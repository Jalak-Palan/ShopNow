import Link from "next/link";
import { connectToDatabase } from "@/lib/db";
import Product from "@/models/product";
import DeleteProductButton from "@/components/admin/DeleteProductButton";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Products – ShopNow",
};

const PAGE_SIZE = 10;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  await connectToDatabase();

  const params = await searchParams;
  const q = (params.q || "").trim();
  const category = (params.category || "").trim();
  const page = Math.max(1, Number(params.page || "1") || 1);

  const filter: Record<string, unknown> = {};
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { brand: { $regex: q, $options: "i" } },
    ];
  }
  if (category) {
    filter.category = category;
  }

  const [totalCount, products, categories] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    Product.distinct("category"),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  function buildPageHref(nextPage: number) {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (category) sp.set("category", category);
    sp.set("page", String(nextPage));
    return `/admin/products?${sp.toString()}`;
  }

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Product Management</h1>
          <p style={{ color: "#6b7280", fontSize: "14px" }}>
            Showing {products.length} of {totalCount} products
          </p>
        </div>
        <Link href="/admin/products/new" className="btn btn-primary">
          + Add New Product
        </Link>
      </div>

      <form
        method="GET"
        action="/admin/products"
        style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}
      >
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Search product name or brand..."
          style={{
            padding: "8px 12px",
            border: "1px solid #d1d5db",
            borderRadius: "6px",
            minWidth: "240px",
          }}
        />
        <select
          name="category"
          defaultValue={category}
          style={{
            padding: "8px 12px",
            border: "1px solid #d1d5db",
            borderRadius: "6px",
          }}
        >
          <option value="">All Categories</option>
          {categories.sort().map((c) => (
            <option key={c} value={c}>
              {c.replace(/-/g, " ")}
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn-primary">
          Filter
        </button>
        {(q || category) && (
          <Link href="/admin/products" className="btn">
            Reset
          </Link>
        )}
      </form>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Rating</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={String(p._id)}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <img
                      src={p.images[0] || "/file.svg"}
                      alt={p.name}
                      style={{
                        width: "44px",
                        height: "44px",
                        objectFit: "cover",
                        borderRadius: "6px",
                        border: "1px solid #e5e7eb",
                      }}
                    />
                    <div>
                      <div style={{ fontWeight: 700 }}>{p.name}</div>
                      <div style={{ fontSize: "12px", color: "#6b7280" }}>
                        {p.brand}
                      </div>
                    </div>
                  </div>
                </td>
                <td>{p.category.replace(/-/g, " ")}</td>
                <td>
                  <strong>${p.price.toFixed(2)}</strong>
                </td>
                <td>
                  <span
                    style={{
                      fontWeight: 700,
                      color: p.stock <= 5 ? "#dc2626" : "#111827",
                    }}
                  >
                    {p.stock}
                  </span>
                </td>
                <td>
                  ★ {p.rating.toFixed(1)} ({p.numReviews})
                </td>
                <td>
                  <span
                    className="status-badge"
                    style={{
                      backgroundColor: p.isActive ? "#dcfce7" : "#f3f4f6",
                      color: p.isActive ? "#166534" : "#4b5563",
                      borderColor: p.isActive ? "#86efac" : "#d1d5db",
                    }}
                  >
                    {p.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <Link
                      href={`/admin/products/${String(p._id)}/edit`}
                      className="btn"
                      style={{ fontSize: "12px", padding: "4px 10px" }}
                    >
                      Edit
                    </Link>
                    <DeleteProductButton
                      productId={String(p._id)}
                      productName={p.name}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination-row">
          {page > 1 && (
            <Link href={buildPageHref(page - 1)} className="btn">
              Previous
            </Link>
          )}
          <span style={{ fontSize: "14px", color: "#4b5563" }}>
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Link href={buildPageHref(page + 1)} className="btn">
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
