import Link from "next/link";
import { connectToDatabase } from "@/lib/db";
import Review from "@/models/review";
import DeleteReviewButton from "@/components/admin/DeleteReviewButton";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Reviews – ShopNow",
};

export default async function AdminReviewsPage() {
  await connectToDatabase();

  const reviews = await Review.find({})
    .populate("productId", "name")
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Product Reviews</h1>
          <p style={{ color: "#6b7280", fontSize: "14px" }}>
            {reviews.length} total customer reviews
          </p>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="empty-box">
          <p style={{ color: "#6b7280" }}>No reviews submitted yet.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Reviewer</th>
                <th>Rating</th>
                <th>Comment</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => {
                const prod = r.productId as unknown as {
                  _id?: unknown;
                  name?: string;
                } | null;
                const prodId = prod?._id ? String(prod._id) : "";
                return (
                  <tr key={String(r._id)}>
                    <td>
                      {prodId ? (
                        <Link href={`/products/${prodId}`} style={{ fontWeight: 700 }}>
                          {prod?.name || prodId}
                        </Link>
                      ) : (
                        <span>Deleted Product</span>
                      )}
                    </td>
                    <td>
                      <div>{r.userName}</div>
                      {r.verifiedPurchase && (
                        <span style={{ fontSize: "11px", color: "#15803d", fontWeight: 600 }}>
                          Verified Purchase
                        </span>
                      )}
                    </td>
                    <td style={{ color: "#d97706", fontWeight: 700 }}>
                      {"★".repeat(r.rating)} ({r.rating}/5)
                    </td>
                    <td style={{ maxWidth: "360px" }}>{r.comment}</td>
                    <td>
                      {r.createdAt
                        ? new Date(r.createdAt).toLocaleDateString()
                        : ""}
                    </td>
                    <td>
                      <DeleteReviewButton reviewId={String(r._id)} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
