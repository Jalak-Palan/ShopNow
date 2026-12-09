import { connectToDatabase } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import Product from "@/models/product";
import WishlistClient from "@/components/WishlistClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Wishlist – ShopNow",
};

export default async function WishlistPage() {
  await requireUser("/wishlist");
  await connectToDatabase();

  const products = await Product.find({ isActive: true })
    .select("name price category brand images variants stock")
    .lean();

  const serialized = products.map((p) => ({
    _id: String(p._id),
    name: p.name,
    price: p.price,
    category: p.category,
    brand: p.brand,
    images: p.images,
    variants: p.variants || [],
    stock: p.stock,
  }));

  return (
    <div>
      <div className="page-header" style={{ marginBottom: "24px" }}>
        <h1>My Wishlist</h1>
        <p>Products you saved for later</p>
      </div>

      <div className="section" style={{ paddingTop: 0 }}>
        <WishlistClient allProducts={serialized} />
      </div>
    </div>
  );
}
