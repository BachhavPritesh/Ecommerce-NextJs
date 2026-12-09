"use client";

import { useState } from "react";
import { useCartStore } from "@/store/cartStore";
import type { Product } from "@/data/products";

export default function AddToCartButton({ product }: { product: Product }) {
  const addToCart = useCartStore((state) => state.addToCart);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const handleClick = async () => {
    setAdding(true);
    const success = await addToCart(product);
    setAdding(false);

    if (success) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={adding}
      className="mt-6 rounded bg-black px-6 py-3 text-white transition hover:bg-gray-800 disabled:opacity-50"
    >
      {adding ? "Adding..." : added ? "Added to Cart!" : "Add to Cart"}
    </button>
  );
}
