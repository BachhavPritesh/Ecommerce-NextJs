import Link from "next/link";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { requireAdmin } from "@/lib/auth-helpers";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import OrderStatusBadge from "@/components/admin/OrderStatusBadge";
import AdminOrderActions from "@/components/admin/AdminOrderActions";
import { getAllowedAdminTransitions } from "@/lib/services/order-status";

export const dynamic = "force-dynamic";

type AdminOrderDetailProps = {
  params: Promise<{ id: string }>;
};

type OrderItem = {
  productId: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

type StatusHistoryItem = {
  status: string;
  reason?: string;
  updatedBy?: string;
  updatedAt: Date;
};

type AdminOrderDoc = {
  _id: { toString(): string };
  orderNumber?: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  shippingAddress?: {
    customerName?: string;
    email?: string;
    phone?: string;
    address?: string;
  };
  items: OrderItem[];
  subtotal?: number;
  shippingFee?: number;
  totalPrice: number;
  total?: number;
  paymentMethod?: string;
  status: string;
  statusHistory?: StatusHistoryItem[];
  deliveredAt?: Date;
  createdAt: Date;
};

export default async function AdminOrderDetailsPage({
  params,
}: AdminOrderDetailProps) {
  await requireAdmin();
  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectDB();

  const order = (await Order.findById(id).lean()) as unknown as AdminOrderDoc | null;

  if (!order) {
    notFound();
  }

  const orderNumber =
    order.orderNumber || order._id.toString().slice(-8).toUpperCase();
  const currentStatus = String(order.status || "PENDING").toUpperCase();
  const allowedTransitions = getAllowedAdminTransitions(currentStatus);

  const shipping = {
    customerName: order.shippingAddress?.customerName ?? order.customerName,
    email: order.shippingAddress?.email ?? order.email,
    phone: order.shippingAddress?.phone ?? order.phone,
    address: order.shippingAddress?.address ?? order.address,
  };

  const totalAmount = order.total ?? order.totalPrice;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
            className="text-sm text-slate-500 hover:underline"
          >
            ← Back to Orders
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Order {orderNumber}
          </h1>
          <p className="text-xs text-slate-500">
            Placed on{" "}
            {new Date(order.createdAt).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
            {order.deliveredAt && (
              <>
                {" "}
                • Delivered on{" "}
                {new Date(order.deliveredAt).toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </>
            )}
          </p>
        </div>

        <OrderStatusBadge status={currentStatus} />
      </div>

      {/* Status Update Actions */}
      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-base font-semibold text-slate-900">
          Order Status Actions
        </h2>
        <AdminOrderActions
          orderId={order._id.toString()}
          allowedTransitions={allowedTransitions}
        />
      </div>

      {/* Customer & Shipping Info */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-base font-semibold text-slate-900">
            Customer Information
          </h2>
          <div className="space-y-1.5 text-sm text-slate-700">
            <p>
              <span className="font-medium text-slate-500">Name:</span>{" "}
              {shipping.customerName}
            </p>
            <p>
              <span className="font-medium text-slate-500">Email:</span>{" "}
              {shipping.email}
            </p>
            <p>
              <span className="font-medium text-slate-500">Phone:</span>{" "}
              {shipping.phone}
            </p>
            <p>
              <span className="font-medium text-slate-500">Payment:</span>{" "}
              {order.paymentMethod || "COD"}
            </p>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-base font-semibold text-slate-900">
            Shipping Address
          </h2>
          <p className="text-sm whitespace-pre-line text-slate-700">
            {shipping.address}
          </p>
        </div>
      </div>

      {/* Ordered Items */}
      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Ordered Products
        </h2>
        <div className="space-y-4">
          {order.items.map((item, idx) => (
            <div
              key={`${item.productId}-${idx}`}
              className="flex items-center justify-between gap-4 border-b pb-4 last:border-b-0 last:pb-0"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-14 w-14 rounded-lg border object-cover"
                />
                <div>
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    ₹{item.price} × {item.quantity}
                  </p>
                </div>
              </div>
              <p className="font-semibold text-slate-900">
                ₹{item.price * item.quantity}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex justify-between border-t pt-4 text-lg font-bold text-slate-900">
          <span>Total Amount</span>
          <span>₹{totalAmount}</span>
        </div>
      </div>

      {/* Status History Timeline */}
      <div className="rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Status History Timeline
        </h2>

        {!order.statusHistory || order.statusHistory.length === 0 ? (
          <p className="text-sm text-slate-500">
            No status history recorded for this order.
          </p>
        ) : (
          <ol className="space-y-4 border-l-2 border-slate-200 pl-4">
            {order.statusHistory.map((entry, idx) => (
              <li key={idx} className="relative">
                <div className="flex flex-wrap items-center gap-2">
                  <OrderStatusBadge status={entry.status} />
                  <span className="text-xs text-slate-500">
                    {new Date(entry.updatedAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
                {entry.reason && (
                  <p className="mt-1 text-sm text-slate-700">{entry.reason}</p>
                )}
                {entry.updatedBy && (
                  <p className="text-xs text-slate-400">
                    Updated by {entry.updatedBy}
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
