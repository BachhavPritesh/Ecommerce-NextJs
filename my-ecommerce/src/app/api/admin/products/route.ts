import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import { requireAdminApi } from "@/lib/auth-helpers";
import { adminProductSchema } from "@/lib/validations/product";

export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit")) || 10));

    const filter: Record<string, unknown> = {};

    if (category && category !== "All") {
      filter.category = new RegExp(
        `^${category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        "i"
      );
    }

    if (search) {
      filter.name = new RegExp(
        search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort({ createdAt: -1, id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return NextResponse.json({
      products,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    console.error("Admin fetch products error:", error);
    return NextResponse.json(
      { message: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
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

    const lastProduct = await Product.findOne()
      .sort({ id: -1 })
      .select("id")
      .lean();
    const nextId = (lastProduct?.id ?? 0) + 1;

    const data = validation.data;
    const product = await Product.create({
      id: nextId,
      name: data.name,
      description: data.description,
      price: data.price,
      category: data.category,
      subCategory: data.subCategory,
      brand: data.brand,
      image: data.images[0],
      images: data.images,
      stock: data.stock,
      variants: data.variants,
      isActive: data.isActive,
    });

    revalidatePath("/products");
    revalidatePath("/home");
    revalidatePath("/admin/products");
    revalidatePath("/admin");

    return NextResponse.json(
      {
        message: "Product created successfully",
        product,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin create product error:", error);
    return NextResponse.json(
      { message: "Failed to create product" },
      { status: 500 }
    );
  }
}
