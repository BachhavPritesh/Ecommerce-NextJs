import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import connectDB from "@/lib/db";
import Product from "@/models/Product";

const CATEGORY_OPTIONS = [
  "All",
  "Electronics",
  "Fashion",
  "Home & Kitchen",
  "Accessories",
];

type ProductsPageProps = {
  searchParams: Promise<{
    category?: string;
    search?: string;
  }>;
};

export default async function ProductsScreen({
  searchParams,
}: ProductsPageProps) {
  const { category, search } = await searchParams;

  await connectDB();

  const filter: Record<string, unknown> = {
    isActive: { $ne: false },
  };

  if (category && category !== "All") {
    filter.category = new RegExp(`^${category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
  }

  if (search?.trim()) {
    filter.name = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  }

  const products = await Product.find(filter).sort({ id: 1 }).lean();
  const activeCategory = category || "All";

  return (
    <div className="mx-auto max-w-7xl p-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold">All Products</h1>

        <form action="/products" method="GET" className="flex gap-2">
          {activeCategory !== "All" && (
            <input type="hidden" name="category" value={activeCategory} />
          )}
          <input
            type="text"
            name="search"
            defaultValue={search || ""}
            placeholder="Search products..."
            className="rounded border px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded bg-black px-4 py-2 text-sm text-white hover:bg-gray-800"
          >
            Search
          </button>
        </form>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {CATEGORY_OPTIONS.map((cat) => {
          const isActive =
            activeCategory.toLowerCase() === cat.toLowerCase();
          const href =
            cat === "All"
              ? "/products"
              : `/products?category=${encodeURIComponent(cat)}`;

          return (
            <Link
              key={cat}
              href={href}
              className={`rounded-full border px-4 py-1.5 text-sm transition ${
                isActive
                  ? "border-black bg-black text-white"
                  : "hover:bg-gray-100"
              }`}
            >
              {cat}
            </Link>
          );
        })}
      </div>

      {products.length === 0 ? (
        <div className="rounded-lg border p-8 text-center">
          <p className="mb-4 text-gray-600">
            No products found matching your criteria.
          </p>
          <Link
            href="/products"
            className="inline-block rounded bg-black px-5 py-2.5 text-sm text-white hover:bg-gray-800"
          >
            Reset Filters
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
          {products.map((data) => (
            <ProductCard
              key={data.id}
              product={{
                id: data.id,
                name: data.name,
                price: data.price,
                description: data.description,
                image: data.image,
                category: data.category,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
