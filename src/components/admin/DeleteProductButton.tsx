"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteProductAction } from "@/actions/product.actions";

export default function DeleteProductButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (
      !confirm(
        `Delete "${productName}"? If it has existing orders, it will be deactivated (soft-deleted) instead.`
      )
    ) {
      return;
    }

    setLoading(true);
    const res = await deleteProductAction(productId);
    setLoading(false);

    if (!res.success) {
      alert(res.error || "Failed to delete product.");
      return;
    }

    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={loading}
      className="btn btn-danger"
      style={{ fontSize: "12px", padding: "4px 10px" }}
    >
      {loading ? "..." : "Delete"}
    </button>
  );
}
