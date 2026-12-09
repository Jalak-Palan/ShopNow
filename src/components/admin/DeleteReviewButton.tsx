"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteReviewAction } from "@/actions/review.actions";

export default function DeleteReviewButton({ reviewId }: { reviewId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    if (!confirm("Delete this review and recalculate the product rating?")) return;
    setLoading(true);
    const res = await deleteReviewAction(reviewId);
    setLoading(false);
    if (!res.success) {
      alert(res.error || "Failed to delete review.");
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
