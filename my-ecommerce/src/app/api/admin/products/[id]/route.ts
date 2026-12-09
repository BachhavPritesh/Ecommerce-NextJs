import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import Order from "@/models/Order";
import { requireAdminApi } from "@/lib/auth-helpers";
import { adminProductSchema } from "@/lib/validations/product";

type ProductRouteContext = {
  params: Promise<{ id: string }>;
};

async function findProductByParam(idParam: string) {
  if (mongoose.Types.ObjectId.isValid(idParam)) {
    return Product.findById(idParam);
  }
  const numericId = Number(idParam);
  if (!Number.isNaN(numericId)) {
    return Product.findOne({ id: numericId });
  }
  return null;
}

export async function GET(_request: Request, context: ProductRouteContext) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    await connectDB();

    const product = await findProductByParam(id);
    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error("Admin get product error:", error);
    return NextResponse.json(
      { message: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, context: ProductRouteContext) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const validation = adminProductSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          message:
            validation.error.issues[0]?.message || "Invalid product data",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const product = await findProductByParam(id);
    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    const data = validation.data;
    product.name = data.name;
    product.description = data.description;
    product.price = data.price;
    product.category = data.category;
    product.subCategory = data.subCategory;
    product.brand = data.brand;
    product.image = data.images[0];
    product.images = data.images;
    product.stock = data.stock;
    product.variants = data.variants;
    product.isActive = data.isActive;

    await product.save();

    revalidatePath("/products");
    revalidatePath(`/products/${product.id}`);
    revalidatePath("/home");
    revalidatePath("/admin/products");
    revalidatePath("/admin");

    return NextResponse.json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Admin update product error:", error);
    return NextResponse.json(
      { message: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: ProductRouteContext) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    await connectDB();

    const product = await findProductByParam(id);
    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    const hasOrders = await Order.exists({ "items.productId": product.id });

    if (hasOrders) {
      product.isActive = false;
      await product.save();

      revalidatePath("/products");
      revalidatePath(`/products/${product.id}`);
      revalidatePath("/home");
      revalidatePath("/admin/products");
      revalidatePath("/admin");

      return NextResponse.json({
        message: "Product is referenced in existing orders and was deactivated (soft deleted).",
        softDeleted: true,
      });
    }

    await product.deleteOne();

    revalidatePath("/products");
    revalidatePath(`/products/${product.id}`);
    revalidatePath("/home");
    revalidatePath("/admin/products");
    revalidatePath("/admin");

    return NextResponse.json({
      message: "Product deleted successfully",
      softDeleted: false,
    });
  } catch (error) {
    console.error("Admin delete product error:", error);
    return NextResponse.json(
      { message: "Failed to delete product" },
      { status: 500 }
    );
  }
}
