import Link from "next/link";
import { notFound } from "next/navigation";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import ProductCard from "@/components/ProductCard";

type CategoryPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

const SLUG_TO_CATEGORY: Record<string, string> = {
  electronics: "Electronics",
  fashion: "Fashion",
  "home-kitchen": "Home & Kitchen",
  accessories: "Accessories",
};

const CategoriesPage = async ({ params }: CategoryPageProps) => {
  const { slug } = await params;
  const categoryName = SLUG_TO_CATEGORY[slug.toLowerCase()];

  if (!categoryName) {
    notFound();
  }

  await connectDB();

  const categoryProducts = await Product.find({
    isActive: { $ne: false },
    category: new RegExp(`^${categoryName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
  }).lean();

  return (
    <div className="mx-auto max-w-7xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">{categoryName}</h1>
        <Link
          href="/products"
          className="text-sm text-gray-600 hover:underline"
        >
          View All Products
        </Link>
      </div>

      {categoryProducts.length === 0 ? (
        <div className="rounded-lg border p-8 text-center">
          <p className="mb-4 text-gray-600">
            No products available in {categoryName} yet.
          </p>
          <Link
            href="/products"
            className="inline-block rounded bg-black px-5 py-2.5 text-sm text-white hover:bg-gray-800"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
          {categoryProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={{
                id: product.id,
                name: product.name,
                price: product.price,
                description: product.description,
                image: product.image,
                category: product.category,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoriesPage;
