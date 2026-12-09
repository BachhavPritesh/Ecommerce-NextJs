import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { z } from "zod";
import { requireUserApi } from "@/lib/auth-helpers";
import connectDB from "@/lib/db";
import Order from "@/models/Order";

const returnRequestSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(5, "Please provide a reason for the return request"),
});

type ReturnRouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: ReturnRouteContext) {
  const auth = await requireUserApi();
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
    const validation = returnRequestSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message:
            validation.error.issues[0]?.message || "Invalid return reason",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const order = await Order.findOne({
      _id: id,
      userId: auth.user.email,
    });

    if (!order) {
      return NextResponse.json(
        { message: "Order not found" },
        { status: 404 }
      );
    }

    if (String(order.status).toUpperCase() !== "DELIVERED") {
      return NextResponse.json(
        { message: "Returns can only be requested for delivered orders" },
        { status: 400 }
      );
    }

    order.status = "RETURN_REQUESTED";
    if (!Array.isArray(order.statusHistory)) {
      order.statusHistory = [];
    }
    order.statusHistory.push({
      status: "RETURN_REQUESTED",
      reason: validation.data.reason,
      updatedBy: auth.user.email,
      updatedAt: new Date(),
    });

    await order.save();

    revalidatePath("/orders");
    revalidatePath(`/orders/${id}`);
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${id}`);
    revalidatePath("/admin");

    return NextResponse.json({
      message: "Return request submitted",
      status: order.status,
    });
  } catch (error) {
    console.error("Return request error:", error);
    return NextResponse.json(
      { message: "Failed to submit return request" },
      { status: 500 }
    );
  }
}
