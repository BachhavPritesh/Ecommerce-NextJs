import Link from "next/link";
import { requireAdmin } from "@/lib/auth-helpers";
import ProductForm from "@/components/admin/ProductForm";

export default async function AdminNewProductPage() {
  await requireAdmin();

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
          Add New Product
        </h1>
      </div>

      <ProductForm mode="create" />
    </div>
  );
}
