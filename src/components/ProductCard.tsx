import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";
import WishlistButton from "@/components/WishlistButton";

export interface StorefrontProductCardData {
  _id: string;
  name: string;
  price: number;
  category: string;
  brand: string;
  images: string[];
  variants?: { name: string; options: string[] }[];
  stock: number;
  rating: number;
  numReviews: number;
}

export default function ProductCard({
  product,
}: {
  product: StorefrontProductCardData;
}) {
  const defaultVariant = product.variants?.[0]?.options?.[0] || "Standard";
  const image = product.images[0] || "/file.svg";

  return (
    <div className="product-card">
      <Link href={`/products/${product._id}`} className="product-card-link">
        <img src={image} alt={product.name} />
        <div className="product-card-body">
          <p className="cat-label">
            {product.category.replace(/-/g, " ")} · {product.brand}
          </p>
          <h2>{product.name}</h2>
          <div className="price-row">
            <span className="price">${product.price.toFixed(2)}</span>
            <span className="rating">
              ★ {product.rating.toFixed(1)} ({product.numReviews})
            </span>
          </div>
          <p
            style={{
              fontSize: "12px",
              marginTop: "6px",
              color: product.stock > 0 ? "#15803d" : "#dc2626",
              fontWeight: 600,
            }}
          >
            {product.stock > 5
              ? "In Stock"
              : product.stock > 0
                ? `Only ${product.stock} left`
                : "Out of Stock"}
          </p>
        </div>
      </Link>

      <div
        className="product-card-actions"
        style={{ display: "flex", gap: "8px", alignItems: "center" }}
      >
        <div style={{ flex: 1 }}>
          <AddToCartButton
            product={{
              productId: product._id,
              name: product.name,
              price: product.price,
              image,
              variant: defaultVariant,
              stock: product.stock,
            }}
            fullWidth
          />
        </div>
        <WishlistButton productId={product._id} compact />
      </div>
    </div>
  );
}
