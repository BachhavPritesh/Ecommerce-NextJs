import type { Product } from "@/data/products";

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="rounded border p-4">
      <img
        src={product.image}
        alt={product.name}
        className="h-48 w-full object-cover"
      />

      <h3 className="mt-3 text-lg font-semibold">{product.name}</h3>

      <p className="mt-2 text-gray-600">{product.description}</p>

      <p className="mt-2 font-bold">₹{product.price}</p>
    </div>
  );
}