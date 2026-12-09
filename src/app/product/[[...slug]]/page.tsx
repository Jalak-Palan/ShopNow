import { notFound } from "next/navigation";
import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";

type Product = {
    id: number;
    title: string;
    category: string;
    price: number;
    thumbnail: string;
    description: string;
    rating: number;
    stock: number;
    brand?: string;
    images?: string[];
};

type ProductList = { products: Product[] };

function formatCategory(slug: string): string {
    return slug
        .split("-")
        .filter(Boolean)
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(" ");
}

const ProductPage = async ({
    params,
}: {
    params: Promise<{ slug?: string[] }>;
}) => {
    const { slug = [] } = await params;
    if (slug.length > 2) return notFound();

    // /product
    if (slug.length === 0) {
        const res = await fetch("https://dummyjson.com/products?limit=30");
        if (!res.ok) return notFound();
        const data: ProductList = await res.json();

        return (
            <div>
                <div className="page-header" style={{ marginBottom: "24px" }}>
                    <h1>All Products</h1>
                    <p>Showing {data.products.length} products</p>
                </div>
                <div className="section" style={{ paddingTop: 0 }}>
                    <div className="product-grid">
                        {data.products.map((p) => {
                            const displayCat = formatCategory(p.category);
                            return (
                                <div key={p.id} className="product-card">
                                    <Link href={`/product/${p.category}/${p.id}`} className="product-card-link">
                                        <img src={p.thumbnail} alt={p.title} />
                                        <div className="product-card-body">
                                            <p className="cat-label">{displayCat}</p>
                                            <h2>{p.title}</h2>
                                            <div className="price-row">
                                                <span className="price">${p.price}</span>
                                                <span className="rating">Rating: {p.rating}</span>
                                            </div>
                                        </div>
                                    </Link>
                                    <div className="product-card-actions">
                                        <AddToCartButton
                                            product={{
                                                id: p.id,
                                                title: p.title,
                                                price: p.price,
                                                thumbnail: p.thumbnail,
                                                category: displayCat,
                                            }}
                                            maxStock={p.stock}
                                            fullWidth
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    // /product/[category]
    if (slug.length === 1) {
        const category = slug[0];
        const res = await fetch(`https://dummyjson.com/products/category/${category}`);
        if (!res.ok) return notFound();
        const data: ProductList = await res.json();
        const displayName = formatCategory(category);

        return (
            <div>
                <div className="page-header" style={{ marginBottom: "24px" }}>
                    <Link href="/categories" className="back-link">Back to Categories</Link>
                    <h1>{displayName}</h1>
                    <p>{data.products.length} products found</p>
                </div>
                <div className="section" style={{ paddingTop: 0 }}>
                    <div className="product-grid">
                        {data.products.map((p) => (
                            <div key={p.id} className="product-card">
                                <Link href={`/product/${category}/${p.id}`} className="product-card-link">
                                    <img src={p.thumbnail} alt={p.title} />
                                    <div className="product-card-body">
                                        <h2>{p.title}</h2>
                                        <div className="price-row">
                                            <span className="price">${p.price}</span>
                                            <span className="rating">Rating: {p.rating}</span>
                                        </div>
                                    </div>
                                </Link>
                                <div className="product-card-actions">
                                    <AddToCartButton
                                        product={{
                                            id: p.id,
                                            title: p.title,
                                            price: p.price,
                                            thumbnail: p.thumbnail,
                                            category: displayName,
                                        }}
                                        maxStock={p.stock}
                                        fullWidth
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // /product/[category]/[id]
    if (slug.length === 2) {
        const [category, productId] = slug;
        const res = await fetch(`https://dummyjson.com/products/${productId}`);
        if (!res.ok) return notFound();
        const p: Product = await res.json();
        const displayCat = formatCategory(category);

        return (
            <div style={{ padding: "32px 0" }}>
                <div className="detail-grid">
                    <div>
                        <img src={p.thumbnail} alt={p.title} className="detail-img" />
                    </div>
                    <div className="detail-info">
                        <div className="breadcrumb">
                            <Link href="/">Home</Link><span>/</span>
                            <Link href="/product">Products</Link><span>/</span>
                            <Link href={`/product/${category}`}>{displayCat}</Link><span>/</span>
                            <span>{p.title}</span>
                        </div>
                        <span className="detail-cat">{displayCat}</span>
                        <h1>{p.title}</h1>
                        {p.brand && <p style={{ fontSize: "13px", color: "#888", marginBottom: "10px" }}>by {p.brand}</p>}
                        <p>{p.description}</p>
                        <p className="detail-price">${p.price}</p>
                        <p style={{ fontSize: "13px", color: "#555", marginBottom: "16px" }}>Rating: {p.rating} / 5</p>
                        {p.stock !== undefined && (
                            <p style={{ fontSize: "13px", color: p.stock > 0 ? "#16a34a" : "#c0392b", marginBottom: "16px" }}>
                                {p.stock > 0 ? `In Stock (${p.stock} left)` : "Out of Stock"}
                            </p>
                        )}
                        <div className="detail-actions">
                            <AddToCartButton
                                product={{
                                    id: p.id,
                                    title: p.title,
                                    price: p.price,
                                    thumbnail: p.thumbnail,
                                    category: displayCat,
                                }}
                                showQuantitySelector
                                maxStock={p.stock}
                            />
                            <Link href="/items" className="btn">View Cart</Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return notFound();
};

export default ProductPage;
