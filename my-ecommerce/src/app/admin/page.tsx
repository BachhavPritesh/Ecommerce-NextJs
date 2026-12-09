import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import { getAdminDashboardStats } from "@/lib/services/admin-dashboard";
import OrderStatusBadge from "@/components/admin/OrderStatusBadge";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireAdmin();
  const stats = await getAdminDashboardStats();

  const maxDailyRevenue = Math.max(
    1,
    ...stats.revenue.dailyChart.map((d) => Math.max(0, d.amount))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Overview of orders, revenue, inventory, and customers
          </p>
        </div>

        <div className="flex gap-3">
          <Link
            href="/admin/products/new"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
          >
            + Add Product
          </Link>
          <Link
            href="/admin/orders"
            className="rounded-lg border bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Manage Orders
          </Link>
        </div>
      </div>

      {/* Order Statistics */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">
          Order Statistics
        </h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
          <StatCard label="Total Orders" value={stats.orderStats.total} />
          <StatCard
            label="Pending"
            value={stats.orderStats.pending}
            accent="text-amber-600"
          />
          <StatCard
            label="Confirmed / Shipped"
            value={stats.orderStats.confirmedOrShipped}
            accent="text-indigo-600"
          />
          <StatCard
            label="Delivered"
            value={stats.orderStats.delivered}
            accent="text-emerald-600"
          />
          <StatCard
            label="Cancelled / Rejected"
            value={stats.orderStats.cancelledOrRejected}
            accent="text-red-600"
          />
          <StatCard
            label="Return Requests"
            value={stats.orderStats.returnRequested}
            accent="text-orange-600"
          />
        </div>
      </section>

      {/* Revenue & Store Overview */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="mb-4 text-base font-semibold text-slate-900">
            Revenue Summary (Net Sales &amp; Refunds)
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <RevenueCard label="Today" amount={stats.revenue.today} />
            <RevenueCard label="Yesterday" amount={stats.revenue.yesterday} />
            <RevenueCard label="This Week" amount={stats.revenue.thisWeek} />
            <RevenueCard label="Last Week" amount={stats.revenue.lastWeek} />
          </div>

          <div className="mt-6">
            <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-500">
              7-Day Revenue Trend
            </p>
            <div className="flex h-36 items-end gap-2">
              {stats.revenue.dailyChart.map((day) => {
                const heightPct =
                  day.amount > 0
                    ? Math.max(8, Math.round((day.amount / maxDailyRevenue) * 100))
                    : 4;
                return (
                  <div
                    key={day.date}
                    className="flex flex-1 flex-col items-center gap-1"
                  >
                    <span className="text-[10px] text-slate-500">
                      ₹{day.amount}
                    </span>
                    <div
                      className={`w-full rounded-t ${
                        day.amount > 0 ? "bg-indigo-500" : "bg-slate-200"
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[11px] text-slate-600">
                      {day.date}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">Total Products</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {stats.totalProducts}
            </p>
            <Link
              href="/admin/products"
              className="mt-3 inline-block text-xs font-medium text-indigo-600 hover:underline"
            >
              View all products →
            </Link>
          </div>

          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Total Customers
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {stats.totalCustomers}
            </p>
            <Link
              href="/admin/users"
              className="mt-3 inline-block text-xs font-medium text-indigo-600 hover:underline"
            >
              View users →
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Orders & Low Stock */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              View all →
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="text-sm text-slate-500">No orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">Order</th>
                    <th className="py-2 pr-4">Customer</th>
                    <th className="py-2 pr-4">Total</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {stats.recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-4 font-medium">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="text-indigo-600 hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-4">
                        <p className="font-medium text-slate-900">
                          {order.customerName}
                        </p>
                        <p className="text-xs text-slate-500">{order.email}</p>
                      </td>
                      <td className="py-2.5 pr-4 font-semibold">
                        ₹{order.totalPrice}
                      </td>
                      <td className="py-2.5 pr-4">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="py-2.5 text-xs text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Low-Stock Products (≤ 5)
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              Manage →
            </Link>
          </div>

          {stats.lowStockProducts.length === 0 ? (
            <p className="text-sm text-slate-500">
              All active products have healthy stock.
            </p>
          ) : (
            <div className="space-y-3">
              {stats.lowStockProducts.map((product) => (
                <div
                  key={product._id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <div className="min-w-0 pr-3">
                    <Link
                      href={`/admin/products/${product._id}/edit`}
                      className="block truncate text-sm font-medium text-slate-900 hover:underline"
                    >
                      {product.name}
                    </Link>
                    <p className="text-xs text-slate-500">{product.category}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      product.stock === 0
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {product.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent = "text-slate-900",
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div className="rounded-xl border bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1.5 text-2xl font-bold ${accent}`}>{value}</p>
    </div>
  );
}

function RevenueCard({ label, amount }: { label: string; amount: number }) {
  return (
    <div className="rounded-lg border bg-slate-50 p-3">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-bold text-slate-900">₹{amount}</p>
    </div>
  );
}
