const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  SHIPPED: "bg-indigo-100 text-indigo-800 border-indigo-200",
  DELIVERED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  CANCELLED: "bg-slate-100 text-slate-700 border-slate-200",
  REJECTED: "bg-red-100 text-red-800 border-red-200",
  RETURN_REQUESTED: "bg-orange-100 text-orange-800 border-orange-200",
  RETURNED: "bg-purple-100 text-purple-800 border-purple-200",
  RETURN_REJECTED: "bg-rose-100 text-rose-800 border-rose-200",
};

export default function OrderStatusBadge({ status }: { status: string }) {
  const normalized = status.toUpperCase();
  const style =
    STATUS_STYLES[normalized] ?? "bg-slate-100 text-slate-800 border-slate-200";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      {normalized.replaceAll("_", " ")}
    </span>
  );
}
