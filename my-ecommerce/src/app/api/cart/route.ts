import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { z } from "zod";
import { authOptions } from "@/auth";
import connectDB from "@/lib/db";
import Cart from "@/models/Cart";
import Product from "@/models/Product";

const cartProductSchema = z.object({
  productId: z.number().int().positive("Invalid product ID"),
});

const updateCartSchema = z.object({
  productId: z.number().int().positive("Invalid product ID"),
  quantity: z.number().int().min(1, "Quantity must be at least 1").max(99, "Maximum quantity is 99"),
});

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

    const cartItems = await Cart.find({ userId }).lean();

    if (cartItems.length === 0) {
      return NextResponse.json([]);
    }

    const products = await Product.find({
      id: { $in: cartItems.map((item) => item.productId) },
    }).lean();

    const cart = cartItems
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) {
          return null;
        }

        return {
          id: item.productId,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: item.quantity,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    return NextResponse.json(cart);
  } catch (error) {
    console.error("Fetch cart error:", error);
    return NextResponse.json(
      { message: "Failed to fetch cart" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validation = cartProductSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { message: validation.error.issues[0]?.message || "Invalid product ID" },
        { status: 400 }
      );
    }

    const { productId } = validation.data;
    const userId = session.user.email.toLowerCase();

    await connectDB();

    const product = await Product.findOne({ id: productId }).lean();
    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    const existingItem = await Cart.findOne({
      userId,
      productId,
    });

    if (existingItem) {
      existingItem.quantity += 1;
      await existingItem.save();
    } else {
      await Cart.create({
        userId,
        productId,
        quantity: 1,
      });
    }

    return NextResponse.json({
      message: "Product added to cart",
    });
  } catch (error) {
    console.error("Add to cart error:", error);
    return NextResponse.json(
      { message: "Failed to add product to cart" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validation = cartProductSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { message: validation.error.issues[0]?.message || "Invalid product ID" },
        { status: 400 }
      );
    }

    const { productId } = validation.data;
    const userId = session.user.email.toLowerCase();

    await connectDB();

    await Cart.findOneAndDelete({
      userId,
      productId,
    });

    return NextResponse.json({
      message: "Product removed from cart",
    });
  } catch (error) {
    console.error("Remove from cart error:", error);
    return NextResponse.json(
      { message: "Failed to remove product from cart" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validation = updateCartSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { message: validation.error.issues[0]?.message || "Invalid product ID or quantity" },
        { status: 400 }
      );
    }

    const { productId, quantity } = validation.data;
    const userId = session.user.email.toLowerCase();

    await connectDB();

    const updatedItem = await Cart.findOneAndUpdate(
      {
        userId,
        productId,
      },
      {
        quantity,
      },
      {
        new: true,
      }
    );

    if (!updatedItem) {
      return NextResponse.json(
        { message: "Cart item not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Cart quantity updated",
    });
  } catch (error) {
    console.error("Update cart error:", error);
    return NextResponse.json(
      { message: "Failed to update cart quantity" },
      { status: 500 }
    );
  }
}
