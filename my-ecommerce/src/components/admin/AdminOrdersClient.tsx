"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OrderStatusBadge from "@/components/admin/OrderStatusBadge";

export type AdminOrderRow = {
  _id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  itemCount: number;
  totalPrice: number;
  status: string;
  createdAt: string;
};

const STATUS_TABS = [
  { label: "Pending", value: "PENDING" },
  { label: "All", value: "ALL" },
  { label: "Confirmed", value: "CONFIRMED" },
  { label: "Shipped", value: "SHIPPED" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Cancelled", value: "CANCELLED" },
  { label: "Rejected", value: "REJECTED" },
  { label: "Return Requested", value: "RETURN_REQUESTED" },
  { label: "Returned", value: "RETURNED" },
];

export default function AdminOrdersClient({
  orders,
  page,
  totalPages,
  total,
  activeStatus,
  initialSearch,
}: {
  orders: AdminOrderRow[];
  page: number;
  totalPages: number;
  total: number;
  activeStatus: string;
  initialSearch: string;
}) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);

  const navigate = (nextStatus: string, nextSearch: string, nextPage: number) => {
    const params = new URLSearchParams();
    params.set("status", nextStatus);
    if (nextSearch.trim()) params.set("search", nextSearch.trim());
    if (nextPage > 1) params.set("page", String(nextPage));
    router.push(`/admin/orders?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(activeStatus, search, 1);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
        <p className="text-sm text-slate-500">
          {total} order{total === 1 ? "" : "s"} matching filter
        </p>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const isActive = activeStatus === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => navigate(tab.value, search, 1)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                isActive
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search */}
      <form
        onSubmit={handleSearch}
        className="flex flex-wrap items-center gap-3 rounded-xl border bg-white p-4 shadow-sm"
      >
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by order number or customer email..."
          className="min-w-60 flex-1 rounded-lg border px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Search
        </button>
        {initialSearch && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              navigate(activeStatus, "", 1);
            }}
            className="rounded-lg border px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            Clear
          </button>
        )}
      </form>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        {orders.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No orders found for this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {order.orderNumber}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">
                        {order.customerName}
                      </p>
                      <p className="text-xs text-slate-500">{order.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {order.itemCount}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      ₹{order.totalPrice}
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/orders/${order._id}`}
                        className="rounded border px-3 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => navigate(activeStatus, search, page - 1)}
              className="rounded-lg border bg-white px-3 py-1.5 text-sm disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => navigate(activeStatus, search, page + 1)}
              className="rounded-lg border bg-white px-3 py-1.5 text-sm disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
