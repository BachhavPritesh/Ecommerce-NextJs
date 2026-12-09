import { requireAdmin } from "@/lib/auth-helpers";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import AdminOrdersClient, {
  type AdminOrderRow,
} from "@/components/admin/AdminOrdersClient";

export const dynamic = "force-dynamic";

type AdminOrdersPageProps = {
  searchParams: Promise<{
    status?: string;
    search?: string;
    page?: string;
  }>;
};

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  await requireAdmin();

  const {
    status = "PENDING",
    search = "",
    page: pageParam,
  } = await searchParams;
  const activeStatus = status.toUpperCase();
  const page = Math.max(1, Number(pageParam) || 1);
  const limit = 10;

  await connectDB();

  const filter: Record<string, unknown> = {};

  if (activeStatus !== "ALL") {
    filter.status = new RegExp(`^${activeStatus}$`, "i");
  }

  if (search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { orderNumber: new RegExp(escaped, "i") },
      { email: new RegExp(escaped, "i") },
      { userId: new RegExp(escaped, "i") },
    ];
  }

  const [ordersRaw, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  const orders: AdminOrderRow[] = ordersRaw.map((o) => ({
    _id: String(o._id),
    orderNumber: o.orderNumber || String(o._id).slice(-8).toUpperCase(),
    customerName: o.customerName,
    email: o.email,
    itemCount: Array.isArray(o.items)
      ? o.items.reduce(
          (sum: number, item: { quantity?: number }) =>
            sum + (item.quantity ?? 1),
          0
        )
      : 0,
    totalPrice: o.total ?? o.totalPrice,
    status: String(o.status || "PENDING").toUpperCase(),
    createdAt: new Date(o.createdAt).toISOString(),
  }));

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <AdminOrdersClient
      orders={orders}
      page={page}
      totalPages={totalPages}
      total={total}
      activeStatus={activeStatus}
      initialSearch={search}
    />
  );
}
