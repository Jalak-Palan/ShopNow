import Link from "next/link";
import { connectToDatabase } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import Product from "@/models/product";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Products – ShopNow",
};

const PAGE_SIZE = 9;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    subcategory?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  await connectToDatabase();
  await ensureSeeded();

  const params = await searchParams;
  const q = (params.q || "").trim();
  const category = (params.category || "").trim();
  const subcategory = (params.subcategory || "").trim();
  const brand = (params.brand || "").trim();
  const minPrice = params.minPrice ? Number(params.minPrice) : undefined;
  const maxPrice = params.maxPrice ? Number(params.maxPrice) : undefined;
  const sort = params.sort || "newest";
  const page = Math.max(1, Number(params.page || "1") || 1);

  const filter: Record<string, unknown> = { isActive: true };
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { brand: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
    ];
  }
  if (category) filter.category = category;
  if (subcategory) filter.subcategory = subcategory;
  if (brand) filter.brand = brand;
  if (
    (minPrice !== undefined && Number.isFinite(minPrice)) ||
    (maxPrice !== undefined && Number.isFinite(maxPrice))
  ) {
    const priceRange: Record<string, number> = {};
    if (minPrice !== undefined && Number.isFinite(minPrice)) priceRange.$gte = minPrice;
    if (maxPrice !== undefined && Number.isFinite(maxPrice)) priceRange.$lte = maxPrice;
    filter.price = priceRange;
  }

  let sortOption: Record<string, 1 | -1> = { createdAt: -1 };
  if (sort === "price-asc") sortOption = { price: 1 };
  else if (sort === "price-desc") sortOption = { price: -1 };
  else if (sort === "rating") sortOption = { rating: -1, numReviews: -1 };

  const [totalCount, products, categories, subcategories, brands] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter)
      .sort(sortOption)
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    Product.distinct("category", { isActive: true }),
    Product.distinct("subcategory", { isActive: true }),
    Product.distinct("brand", { isActive: true }),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  function buildPageHref(nextPage: number) {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (category) sp.set("category", category);
    if (subcategory) sp.set("subcategory", subcategory);
    if (brand) sp.set("brand", brand);
    if (params.minPrice) sp.set("minPrice", params.minPrice);
    if (params.maxPrice) sp.set("maxPrice", params.maxPrice);
    if (sort) sp.set("sort", sort);
    sp.set("page", String(nextPage));
    return `/products?${sp.toString()}`;
  }

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "24px" }}>
        <h1>All Products</h1>
        <p>
          Showing {products.length} of {totalCount} active products
        </p>
      </div>

      <div className="section" style={{ paddingTop: 0 }}>
        <div className="catalog-layout">
          <aside className="catalog-sidebar">
            <form method="GET" action="/products">
              <div className="form-group">
                <label htmlFor="filter-q">Search</label>
                <input
                  id="filter-q"
                  name="q"
                  type="text"
                  defaultValue={q}
                  placeholder="Name, brand, keyword..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="filter-category">Category</label>
                <select id="filter-category" name="category" defaultValue={category}>
                  <option value="">All Categories</option>
                  {categories.sort().map((c) => (
                    <option key={c} value={c}>
                      {c.replace(/-/g, " ")}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="filter-subcategory">Subcategory</label>
                <select
                  id="filter-subcategory"
                  name="subcategory"
                  defaultValue={subcategory}
                >
                  <option value="">All Subcategories</option>
                  {subcategories.sort().map((sc) => (
                    <option key={sc} value={sc}>
                      {sc.replace(/-/g, " ")}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="filter-brand">Brand</label>
                <select id="filter-brand" name="brand" defaultValue={brand}>
                  <option value="">All Brands</option>
                  {brands.sort().map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="filter-min">Min ($)</label>
                  <input
                    id="filter-min"
                    name="minPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={params.minPrice || ""}
                    placeholder="0"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="filter-max">Max ($)</label>
                  <input
                    id="filter-max"
                    name="maxPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={params.maxPrice || ""}
                    placeholder="2000"
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="filter-sort">Sort By</label>
                <select id="filter-sort" name="sort" defaultValue={sort}>
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>

              <div style={{ display: "flex", gap: "8px" }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Apply
                </button>
                <Link href="/products" className="btn">
                  Reset
                </Link>
              </div>
            </form>
          </aside>

          <div>
            {products.length === 0 ? (
              <div className="empty-box">
                <h2 style={{ marginBottom: "8px" }}>No matching products</h2>
                <p style={{ color: "#6b7280", marginBottom: "16px" }}>
                  Try adjusting your search or filter criteria.
                </p>
                <Link href="/products" className="btn btn-primary">
                  Clear Filters
                </Link>
              </div>
            ) : (
              <>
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
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
