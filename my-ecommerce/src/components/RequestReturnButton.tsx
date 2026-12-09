"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RequestReturnButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch(`/api/orders/${orderId}/return`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to request return");
        return;
      }

      setOpen(false);
      router.refresh();
    } catch {
      setError("Network error while submitting return request");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-6">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded border border-orange-600 px-4 py-2 text-sm font-medium text-orange-700 transition hover:bg-orange-50"
        >
          Request Return
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border p-4">
          <h3 className="text-sm font-semibold">Request Return</h3>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Describe why you want to return this order..."
            rows={3}
            required
            className="w-full rounded border p-2 text-sm"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="rounded bg-orange-600 px-4 py-1.5 text-sm text-white hover:bg-orange-700 disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded border px-4 py-1.5 text-sm hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
