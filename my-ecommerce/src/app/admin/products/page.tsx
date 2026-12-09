import { requireAdmin } from "@/lib/auth-helpers";
import connectDB from "@/lib/db";
import Product from "@/models/Product";
import AdminProductsClient, {
  type AdminProductRow,
} from "@/components/admin/AdminProductsClient";

export const dynamic = "force-dynamic";

type AdminProductsPageProps = {
  searchParams: Promise<{
    search?: string;
    category?: string;
    page?: string;
  }>;
};

export default async function AdminProductsPage({
  searchParams,
}: AdminProductsPageProps) {
  await requireAdmin();

  const { search = "", category = "All", page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const limit = 10;

  await connectDB();

  const filter: Record<string, unknown> = {};
  if (category && category !== "All") {
    filter.category = new RegExp(
      `^${category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      "i"
    );
  }
  if (search.trim()) {
    filter.name = new RegExp(
      search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
  }

  const [productsRaw, total] = await Promise.all([
    Product.find(filter)
      .sort({ createdAt: -1, id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  const products: AdminProductRow[] = productsRaw.map((p) => ({
    _id: String(p._id),
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    stock: p.stock ?? 0,
    rating: p.rating ?? 0,
    isActive: p.isActive !== false,
    image: p.image,
  }));

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <AdminProductsClient
      products={products}
      page={page}
      totalPages={totalPages}
      total={total}
      initialSearch={search}
      initialCategory={category}
    />
  );
}
