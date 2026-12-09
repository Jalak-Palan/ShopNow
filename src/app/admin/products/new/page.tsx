import Link from "next/link";
import { createProductAction } from "@/actions/product.actions";
import ProductFormClient from "@/components/admin/ProductFormClient";

export const metadata = {
  title: "Add Product – Admin – ShopNow",
};

export default function NewProductPage() {
  return (
    <div>
      <div className="admin-page-head">
        <div>
          <Link href="/admin/products" style={{ fontSize: "14px" }}>
            ← Back to Products
          </Link>
          <h1 style={{ marginTop: "6px" }}>Add New Product</h1>
        </div>
      </div>

      <ProductFormClient mode="create" onSubmitAction={createProductAction} />
    </div>
  );
}
