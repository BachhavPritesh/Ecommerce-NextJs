import { requireAdmin } from "@/lib/auth-helpers";
import connectDB from "@/lib/db";
import Review from "@/models/Review";

export const dynamic = "force-dynamic";

type PopulatedReview = {
  _id: { toString(): string };
  rating: number;
  comment: string;
  createdAt: Date;
  product?: { name?: string } | null;
  user?: { name?: string; email?: string } | null;
};

export default async function AdminReviewsPage() {
  await requireAdmin();
  await connectDB();

  const reviews = (await Review.find()
    .populate("product", "name")
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .lean()) as unknown as PopulatedReview[];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reviews</h1>
        <p className="text-sm text-slate-500">
          {reviews.length} customer review{reviews.length === 1 ? "" : "s"}
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        {reviews.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No customer reviews submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Comment</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {reviews.map((review) => (
                  <tr key={review._id.toString()} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {review.product?.name ?? "Unknown Product"}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">
                        {review.user?.name ?? "Customer"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {review.user?.email ?? ""}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-amber-600">
                      {review.rating} / 5
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {review.comment}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {new Date(review.createdAt).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
