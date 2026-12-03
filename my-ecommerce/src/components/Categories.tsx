
import Link from "next/link";

const categories = [
  { name: "Electronics", slug: "electronics" },
  { name: "Fashion", slug: "fashion" },
  { name: "Home & Kitchen", slug: "home-kitchen" },
  { name: "Accessories", slug: "accessories" },
];

export default function Categories() {
  return (
    <section className="p-6">
      <h2 className="mb-4 text-2xl font-bold">
        Shop by Category
      </h2>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {categories.map((category) => (
          <Link
            key={category.slug}
            href={`/categories/${category.slug}`}
            className="rounded border p-6 text-center transition hover:bg-gray-100"
          >
            {category.name}
          </Link>
        ))}
      </div>
    </section>
  );
}
