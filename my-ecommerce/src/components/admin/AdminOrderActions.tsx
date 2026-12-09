"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const REASON_REQUIRED = new Set([
  "REJECTED",
  "CANCELLED",
  "RETURNED",
  "RETURN_REJECTED",
]);

const BUTTON_STYLES: Record<string, string> = {
  CONFIRMED: "bg-blue-600 text-white hover:bg-blue-700",
  SHIPPED: "bg-indigo-600 text-white hover:bg-indigo-700",
  DELIVERED: "bg-emerald-600 text-white hover:bg-emerald-700",
  REJECTED: "bg-red-600 text-white hover:bg-red-700",
  CANCELLED: "bg-slate-700 text-white hover:bg-slate-800",
  RETURNED: "bg-purple-600 text-white hover:bg-purple-700",
  RETURN_REJECTED: "bg-rose-600 text-white hover:bg-rose-700",
};

export default function AdminOrderActions({
  orderId,
  allowedTransitions,
}: {
  orderId: string;
  allowedTransitions: string[];
}) {
  const router = useRouter();
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  if (allowedTransitions.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        No further admin status actions available for this order.
      </p>
    );
  }

  const requiresReason = selectedStatus
    ? REASON_REQUIRED.has(selectedStatus)
    : false;

  const handleConfirm = async () => {
    if (!selectedStatus) return;

    if (requiresReason && !reason.trim()) {
      setFeedback({
        type: "error",
        text: `Please enter a reason for marking this order as ${selectedStatus}.`,
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: selectedStatus,
          reason: reason.trim(),
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        setFeedback({
          type: "error",
          text: result.message || "Failed to update order status",
        });
      } else {
        setFeedback({
          type: "success",
          text: result.message || "Order status updated",
        });
        setSelectedStatus(null);
        setReason("");
        router.refresh();
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while updating order status",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          className={`rounded-lg border p-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {allowedTransitions.map((nextStatus) => (
          <button
            key={nextStatus}
            type="button"
            onClick={() => {
              setSelectedStatus(nextStatus);
              setReason("");
              setFeedback(null);
            }}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              BUTTON_STYLES[nextStatus] ??
              "bg-slate-900 text-white hover:bg-slate-800"
            }`}
          >
            Mark as {nextStatus.replaceAll("_", " ")}
          </button>
        ))}
      </div>

      {/* Confirmation Modal */}
      {selectedStatus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
            <h3 className="text-lg font-bold text-slate-900">
              Confirm Status Update
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Change order status to{" "}
              <span className="font-semibold">
                {selectedStatus.replaceAll("_", " ")}
              </span>
              ?
            </p>

            <div className="mt-4">
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Reason {requiresReason ? "(Required)" : "(Optional)"}
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                placeholder="Enter reason or note..."
                className="w-full rounded-lg border p-2.5 text-sm"
              />
            </div>

            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setSelectedStatus(null)}
                className="rounded-lg border px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirm}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {submitting ? "Updating..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
