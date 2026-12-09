import Link from "next/link";
import mongoose from "mongoose";
import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { ensureSeeded } from "@/lib/seed";
import { getServerSession } from "@/lib/auth/session";
import Product from "@/models/product";
import Review from "@/models/review";
import Order from "@/models/order";
import ProductDetailClient from "@/components/ProductDetailClient";
import ProductReviews from "@/components/ProductReviews";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  await connectToDatabase();
  await ensureSeeded();

  const product = mongoose.Types.ObjectId.isValid(id)
    ? await Product.findOne({ _id: id, isActive: true }).lean()
    : await Product.findOne({ slug: id, isActive: true }).lean();

  if (!product) return notFound();

  const productId = String(product._id);
  const session = await getServerSession();

  const [reviews, related, deliveredOrder] = await Promise.all([
    Review.find({ productId: product._id }).sort({ createdAt: -1 }).lean(),
    Product.find({
      _id: { $ne: product._id },
      category: product.category,
      isActive: true,
    })
      .limit(4)
      .lean(),
    session
      ? Order.findOne({
          userId: session.userId,
          status: "DELIVERED",
          "items.productId": productId,
        }).lean()
      : null,
  ]);

  const serializedReviews = reviews.map((r) => ({
    _id: String(r._id),
    userId: r.userId,
    userName: r.userName,
    rating: r.rating,
    comment: r.comment,
    verifiedPurchase: r.verifiedPurchase,
    createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
  }));

  const existingUserReview = session
    ? serializedReviews.find((r) => r.userId === session.userId) || null
    : null;

  return (
    <div className="section">
      <div style={{ marginBottom: "20px", fontSize: "14px", color: "#6b7280" }}>
        <Link href="/products">Products</Link> /{" "}
        <Link href={`/categories/${product.category}`}>
          {product.category.replace(/-/g, " ")}
        </Link>{" "}
        / <span>{product.name}</span>
      </div>

      <ProductDetailClient
        product={{
          _id: productId,
          name: product.name,
          price: product.price,
          category: product.category,
          subcategory: product.subcategory,
          brand: product.brand,
          description: product.description,
          images: product.images,
          variants: product.variants || [],
          stock: product.stock,
          rating: product.rating,
          numReviews: product.numReviews,
        }}
      />

      <ProductReviews
        productId={productId}
        averageRating={product.rating}
        numReviews={product.numReviews}
        reviews={serializedReviews}
        currentUserId={session?.userId || null}
        canReview={Boolean(session && deliveredOrder)}
        existingUserReview={existingUserReview}
      />

      {related.length > 0 && (
        <div style={{ marginTop: "48px" }}>
          <p className="section-title">Related Products</p>
          <div className="product-grid">
            {related.map((p) => (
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
        </div>
      )}
    </div>
  );
}
