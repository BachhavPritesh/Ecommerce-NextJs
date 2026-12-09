import Link from "next/link";
import { notFound } from "next/navigation";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import AddToCartButton from "@/components/AddToCartButton";

type ProductDetailProps = {
  params: Promise<{
    id: string;
  }>;
};

const categorySlugMap: Record<string, string> = {
  Electronics: "electronics",
  Fashion: "fashion",
  "Home & Kitchen": "home-kitchen",
  Accessories: "accessories",
};

export default async function ProductDetailsPage({
  params,
}: ProductDetailProps) {
  const { id } = await params;
  const numericId = Number(id);

  if (Number.isNaN(numericId)) {
    notFound();
  }

  await connectDB();

  const product = await Product.findOne({
    id: numericId,
  }).lean();

  if (!product || product.isActive === false) {
    notFound();
  }

  const categorySlug =
    categorySlugMap[product.category] ??
    product.category.toLowerCase().replaceAll(" ", "-");

  return (
    <div className="mx-auto max-w-4xl p-6">
      <Link
        href="/products"
        className="mb-6 inline-block text-sm text-gray-600 hover:underline"
      >
        ← Back to Products
      </Link>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <img
          src={product.image}
          alt={product.name}
          className="h-80 w-full rounded-lg border object-cover"
        />

        <div>
          <Link
            href={`/categories/${categorySlug}`}
            className="inline-block rounded bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200"
          >
            {product.category}
          </Link>

          <h1 className="mt-3 text-3xl font-bold">{product.name}</h1>

          <p className="mt-4 text-gray-600">{product.description}</p>

          <p className="mt-6 text-2xl font-bold">₹{product.price}</p>

          <AddToCartButton
            product={{
              id: product.id,
              name: product.name,
              price: product.price,
              description: product.description,
              image: product.image,
              category: product.category,
            }}
          />
        </div>
      </div>
    </div>
  );
}
