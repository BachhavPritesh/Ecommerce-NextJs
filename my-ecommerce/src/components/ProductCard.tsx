"use client";

import { useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import type { Product } from "@/data/products";

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const addToCart = useCartStore((state) => state.addToCart);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddToCart = async () => {
    setAdding(true);
    const success = await addToCart(product);
    setAdding(false);

    if (success) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    }
  };

  return (
    <div className="flex flex-col justify-between rounded border p-4">
      <div>
        <Link href={`/products/${product.id}`}>
          <img
            src={product.image}
            alt={product.name}
            className="h-48 w-full rounded object-cover"
          />

          <h3 className="mt-3 text-lg font-semibold hover:underline">
            {product.name}
          </h3>

          <p className="mt-1 text-sm text-gray-500">{product.category}</p>
        </Link>

        <p className="mt-2 text-sm text-gray-600">{product.description}</p>
      </div>

      <div>
        <p className="mt-3 font-bold">₹{product.price}</p>

        <button
          onClick={handleAddToCart}
          disabled={adding}
          className="mt-3 w-full rounded bg-black px-4 py-2 text-white transition hover:bg-gray-800 disabled:opacity-50"
        >
          {adding ? "Adding..." : added ? "Added to Cart!" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}
