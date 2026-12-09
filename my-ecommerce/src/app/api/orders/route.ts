import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/auth";
import connectDB from "@/lib/db";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import Order from "@/models/Order";
import { checkoutSchema } from "@/lib/validations/checkout";

function generateOrderNumber() {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${Date.now()}-${randomSuffix}`;
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const userId = session.user.email.toLowerCase();

    await connectDB();

    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Fetch orders error:", error);

    return NextResponse.json(
      { message: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in to place an order." },
        { status: 401 }
      );
    }

    const userId = session.user.email.toLowerCase();

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { message: "Invalid request payload" },
        { status: 400 }
      );
    }

    const validation = checkoutSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message:
            validation.error.issues[0]?.message ||
            "Invalid checkout information",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const cartItems = await Cart.find({ userId }).lean();

    if (cartItems.length === 0) {
      return NextResponse.json(
        { message: "Your cart is empty" },
        { status: 400 }
      );
    }

    const products = await Product.find({
      id: { $in: cartItems.map((item) => item.productId) },
    }).lean();

    const orderItems: Array<{
      productId: number;
      name: string;
      price: number;
      image: string;
      quantity: number;
    }> = [];

    for (const item of cartItems) {
      const product = products.find((p) => p.id === item.productId);

      if (!product || product.isActive === false) {
        return NextResponse.json(
          { message: "Some products in your cart are no longer available" },
          { status: 400 }
        );
      }

      if (!Number.isInteger(item.quantity) || item.quantity < 1) {
        return NextResponse.json(
          { message: "Invalid item quantity in cart" },
          { status: 400 }
        );
      }

      if (typeof product.stock === "number" && product.stock < item.quantity) {
        return NextResponse.json(
          {
            message: `Insufficient stock for ${product.name}. Only ${product.stock} left.`,
          },
          { status: 400 }
        );
      }

      orderItems.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: item.quantity,
      });
    }

    const totalPrice = orderItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    const shippingAddress = {
      customerName: validation.data.customerName,
      email: validation.data.email.toLowerCase(),
      phone: validation.data.phone,
      address: validation.data.address,
    };

    const userObjectId =
      session.user.id && mongoose.Types.ObjectId.isValid(session.user.id)
        ? new mongoose.Types.ObjectId(session.user.id)
        : undefined;

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: userObjectId,
      userId,
      customerName: shippingAddress.customerName,
      email: shippingAddress.email,
      phone: shippingAddress.phone,
      address: shippingAddress.address,
      shippingAddress,
      items: orderItems,
      subtotal: totalPrice,
      shippingFee: 0,
      totalPrice,
      total: totalPrice,
      paymentMethod: "COD",
      status: "PENDING",
      statusHistory: [
        {
          status: "PENDING",
          reason: "Order placed",
          updatedBy: userId,
          updatedAt: new Date(),
        },
      ],
    });

    await Promise.all(
      orderItems.map((item) =>
        Product.updateOne(
          { id: item.productId, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } }
        )
      )
    );

    await Cart.deleteMany({ userId });

    return NextResponse.json(
      {
        message: "Order placed successfully",
        orderId: order._id.toString(),
        orderNumber: order.orderNumber,
        totalPrice,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Place order error:", error);

    return NextResponse.json(
      { message: "Failed to place order. Please try again." },
      { status: 500 }
    );
  }
}
