"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteReviewAction, upsertReviewAction } from "@/actions/review.actions";

export interface ReviewDTO {
  _id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

interface ProductReviewsProps {
  productId: string;
  averageRating: number;
  numReviews: number;
  reviews: ReviewDTO[];
  currentUserId: string | null;
  canReview: boolean;
  existingUserReview: ReviewDTO | null;
}

export default function ProductReviews({
  productId,
  averageRating,
  numReviews,
  reviews,
  currentUserId,
  canReview,
  existingUserReview,
}: ProductReviewsProps) {
  const router = useRouter();
  const [rating, setRating] = useState(existingUserReview?.rating ?? 5);
  const [comment, setComment] = useState(existingUserReview?.comment ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSubmitting(true);

    const res = await upsertReviewAction(productId, { rating, comment });
    setSubmitting(false);

    if (!res.success) {
      setError(res.error || "Could not submit review.");
      return;
    }

    setMessage(existingUserReview ? "Review updated!" : "Review submitted!");
    router.refresh();
  }

  async function handleDelete(reviewId: string) {
    if (!confirm("Delete your review?")) return;
    setError("");
    const res = await deleteReviewAction(reviewId);
    if (!res.success) {
      setError(res.error || "Could not delete review.");
      return;
    }
    setComment("");
    setRating(5);
    setMessage("Review deleted.");
    router.refresh();
  }

  return (
    <div style={{ marginTop: "48px", paddingTop: "32px", borderTop: "1px solid #e5e7eb" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h2 style={{ fontSize: "22px", fontWeight: 700 }}>Customer Reviews</h2>
          <p style={{ color: "#6b7280", fontSize: "14px" }}>
            ★ {averageRating.toFixed(1)} out of 5 · {numReviews} total{" "}
            {numReviews === 1 ? "review" : "reviews"}
          </p>
        </div>
      </div>

      {error && <div className="auth-error">{error}</div>}
      {message && <div className="auth-success">{message}</div>}

      {canReview ? (
        <form
          onSubmit={handleSubmit}
          style={{
            background: "#f9fafb",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "20px",
            marginBottom: "28px",
          }}
        >
          <h3 style={{ fontSize: "16px", fontWeight: 700, marginBottom: "12px" }}>
            {existingUserReview ? "Edit Your Review" : "Write a Verified Purchase Review"}
          </h3>

          <div className="form-group" style={{ maxWidth: "200px" }}>
            <label htmlFor="review-rating">Rating (1–5)</label>
            <select
              id="review-rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Star" : "Stars"}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="review-comment">Your Review</label>
            <textarea
              id="review-comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with this product..."
              required
            />
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? "Saving..."
                : existingUserReview
                  ? "Update Review"
                  : "Submit Review"}
            </button>
            {existingUserReview && (
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => handleDelete(existingUserReview._id)}
              >
                Delete Review
              </button>
            )}
          </div>
        </form>
      ) : (
        <div
          style={{
            background: "#f9fafb",
            border: "1px solid #e5e7eb",
            borderRadius: "8px",
            padding: "14px 18px",
            marginBottom: "24px",
            fontSize: "14px",
            color: "#4b5563",
          }}
        >
          {currentUserId
            ? "You can leave a review once you have a delivered order for this product."
            : "Log in with a verified delivered order to write a review."}
        </div>
      )}

      {reviews.length === 0 ? (
        <p style={{ color: "#6b7280", fontSize: "14px" }}>No reviews yet.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {reviews.map((r) => (
            <div
              key={r._id}
              style={{
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                padding: "16px",
                background: "#fff",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "6px",
                  flexWrap: "wrap",
                  gap: "8px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <strong>{r.userName}</strong>
                  {r.verifiedPurchase && (
                    <span
                      style={{
                        background: "#dcfce7",
                        color: "#166534",
                        fontSize: "11px",
                        fontWeight: 700,
                        padding: "2px 8px",
                        borderRadius: "999px",
                      }}
                    >
                      Verified Purchase
                    </span>
                  )}
                </div>
                <span style={{ fontSize: "12px", color: "#6b7280" }}>
                  {new Date(r.createdAt).toLocaleDateString()}
                </span>
              </div>

              <p style={{ color: "#d97706", fontWeight: 700, fontSize: "14px", marginBottom: "6px" }}>
                {"★".repeat(r.rating)}
                {"☆".repeat(5 - r.rating)} ({r.rating}/5)
              </p>

              <p style={{ fontSize: "14px", color: "#374151" }}>{r.comment}</p>

              {currentUserId && r.userId === currentUserId && (
                <div style={{ marginTop: "10px" }}>
                  <button
                    type="button"
                    onClick={() => handleDelete(r._id)}
                    className="btn btn-danger"
                    style={{ fontSize: "12px", padding: "4px 10px" }}
                  >
                    Delete My Review
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
