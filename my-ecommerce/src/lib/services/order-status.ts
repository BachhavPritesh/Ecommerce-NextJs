import { revalidatePath } from "next/cache";
import connectDB from "@/lib/db";
import Order, { type OrderStatus } from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";

export const ADMIN_ALLOWED_TRANSITIONS: Record<string, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "REJECTED"],
  CONFIRMED: ["SHIPPED", "REJECTED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
  REJECTED: [],
  RETURN_REQUESTED: ["RETURNED", "RETURN_REJECTED"],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const REASON_REQUIRED_STATUSES = new Set<OrderStatus>([
  "REJECTED",
  "CANCELLED",
  "RETURNED",
  "RETURN_REJECTED",
]);

const STOCK_RESTORE_STATUSES = new Set<OrderStatus>([
  "CANCELLED",
  "REJECTED",
  "RETURNED",
]);

export function getAllowedAdminTransitions(currentStatus: string): OrderStatus[] {
  const normalized = String(currentStatus || "PENDING").toUpperCase();
  return ADMIN_ALLOWED_TRANSITIONS[normalized] ?? [];
}

export async function updateOrderStatusByAdmin(params: {
  orderId: string;
  nextStatus: OrderStatus;
  reason?: string;
  adminEmail: string;
}) {
  await connectDB();

  const order = await Order.findById(params.orderId);
  if (!order) {
    return { ok: false as const, status: 404, message: "Order not found" };
  }

  const currentStatus = String(order.status || "PENDING").toUpperCase();
  const allowed = getAllowedAdminTransitions(currentStatus);

  if (!allowed.includes(params.nextStatus)) {
    return {
      ok: false as const,
      status: 400,
      message: `Invalid status transition from ${currentStatus} to ${params.nextStatus}`,
    };
  }

  const trimmedReason = (params.reason ?? "").trim();
  if (REASON_REQUIRED_STATUSES.has(params.nextStatus) && !trimmedReason) {
    return {
      ok: false as const,
      status: 400,
      message: `A reason is required when marking an order as ${params.nextStatus}`,
    };
  }

  order.status = params.nextStatus;
  if (!Array.isArray(order.statusHistory)) {
    order.statusHistory = [];
  }

  order.statusHistory.push({
    status: params.nextStatus,
    reason: trimmedReason,
    updatedBy: params.adminEmail,
    updatedAt: new Date(),
  });

  if (params.nextStatus === "DELIVERED") {
    order.deliveredAt = new Date();
  }

  await order.save();

  // Restore stock when cancelled, rejected, or returned
  if (STOCK_RESTORE_STATUSES.has(params.nextStatus)) {
    await Promise.all(
      order.items.map((item: { productId: number; quantity: number }) =>
        Product.updateOne(
          { id: item.productId },
          { $inc: { stock: item.quantity } }
        )
      )
    );
  }

  // Record revenue entries without duplicates
  const orderAmount = Number(order.total ?? order.totalPrice ?? 0);

  if (params.nextStatus === "DELIVERED") {
    const existingSale = await RevenueEntry.findOne({
      order: order._id,
      type: "SALE",
    }).lean();

    if (!existingSale) {
      await RevenueEntry.create({
        order: order._id,
        type: "SALE",
        amount: Math.abs(orderAmount),
        createdAt: new Date(),
      });
    }
  }

  if (params.nextStatus === "RETURNED") {
    const existingRefund = await RevenueEntry.findOne({
      order: order._id,
      type: "REFUND",
    }).lean();

    if (!existingRefund) {
      await RevenueEntry.create({
        order: order._id,
        type: "REFUND",
        amount: -Math.abs(orderAmount),
        createdAt: new Date(),
      });
    }
  }

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${order._id.toString()}`);
  revalidatePath("/orders");
  revalidatePath(`/orders/${order._id.toString()}`);

  return {
    ok: true as const,
    status: 200,
    message: `Order updated to ${params.nextStatus}`,
    order,
  };
}
