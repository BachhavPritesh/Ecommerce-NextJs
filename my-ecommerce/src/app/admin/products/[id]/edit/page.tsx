import Link from "next/link";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import { requireAdmin } from "@/lib/auth-helpers";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import ProductForm, {
  type InitialProductData,
} from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

type EditProductPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminEditProductPage({
  params,
}: EditProductPageProps) {
  await requireAdmin();
  const { id } = await params;

  await connectDB();

  const product = mongoose.Types.ObjectId.isValid(id)
    ? await Product.findById(id).lean()
    : !Number.isNaN(Number(id))
      ? await Product.findOne({ id: Number(id) }).lean()
      : null;

  if (!product) {
    notFound();
  }

  const initialData: InitialProductData = {
    _id: String(product._id),
    name: product.name,
    description: product.description,
    price: product.price,
    category: product.category,
    subCategory: product.subCategory ?? "",
    brand: product.brand ?? "",
    images:
      Array.isArray(product.images) && product.images.length > 0
        ? product.images
        : [product.image],
    stock: product.stock ?? 0,
    variants: Array.isArray(product.variants)
      ? product.variants.map((v: { name: string; value: string }) => ({
          name: v.name,
          value: v.value,
        }))
      : [],
    isActive: product.isActive !== false,
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <Link
          href="/admin/products"
          className="text-sm text-slate-500 hover:underline"
        >
          ← Back to Products
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Edit Product: {product.name}
        </h1>
      </div>

      <ProductForm mode="edit" initialData={initialData} />
    </div>
  );
}
