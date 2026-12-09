import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth-helpers";
import { ORDER_STATUSES } from "@/models/Order";
import { updateOrderStatusByAdmin } from "@/lib/services/order-status";

const updateStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  reason: z.string().trim().optional().default(""),
});

type StatusRouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: StatusRouteContext) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid order ID" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validation = updateStatusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message:
            validation.error.issues[0]?.message || "Invalid status payload",
        },
        { status: 400 }
      );
    }

    const result = await updateOrderStatusByAdmin({
      orderId: id,
      nextStatus: validation.data.status,
      reason: validation.data.reason,
      adminEmail: auth.user.email,
    });

    if (!result.ok) {
      return NextResponse.json(
        { message: result.message },
        { status: result.status }
      );
    }

    return NextResponse.json({
      message: result.message,
      status: result.order.status,
    });
  } catch (error) {
    console.error("Admin order status update error:", error);
    return NextResponse.json(
      { message: "Failed to update order status" },
      { status: 500 }
    );
  }
}
