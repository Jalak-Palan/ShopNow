import Link from "next/link";
import mongoose from "mongoose";
import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import Product from "@/models/product";
import { updateProductAction } from "@/actions/product.actions";
import ProductFormClient from "@/components/admin/ProductFormClient";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return notFound();

  await connectToDatabase();
  const product = await Product.findById(id).lean();
  if (!product) return notFound();

  const boundUpdateAction = updateProductAction.bind(null, id);
  const variantsText = (product.variants || [])
    .map((v) => `${v.name}: ${v.options.join(", ")}`)
    .join("\n");

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <Link href="/admin/products" style={{ fontSize: "14px" }}>
            ← Back to Products
          </Link>
          <h1 style={{ marginTop: "6px" }}>Edit Product: {product.name}</h1>
        </div>
      </div>

      <ProductFormClient
        mode="edit"
        initialValues={{
          name: product.name,
          description: product.description,
          price: product.price,
          category: product.category,
          subcategory: product.subcategory,
          brand: product.brand,
          stock: product.stock,
          imagesText: product.images.join("\n"),
          variantsText,
          isFeatured: product.isFeatured,
          isActive: product.isActive,
        }}
        onSubmitAction={boundUpdateAction}
      />
    </div>
  );
}
