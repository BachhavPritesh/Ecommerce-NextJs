"use client"

import { useCartStore } from "@/store/cartStore";
import { products, type Product } from "@/data/products";
import Link from "next/link";
import { useState } from "react";


type ProductCardProps = {
    product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {

    // const [added, setAdded] = useState(false);

    const addToCart = useCartStore((state) => (state.addToCart));

    return (
        <div className="rounded border p-4">
            <Link href={`/products/${product.id}`}>

                <img
                    src={product.image}
                    alt={product.name}
                    className="h-48 w-full object-cover"
                />

                <h3 className="mt-3 text-lg font-semibold">{product.name}</h3>

                <p className="mt-1 text-sm text-gray-500">
                    {product.category}
                </p>

            </Link>

            <p className="mt-2 text-gray-600">{product.description}</p>

            <p className="mt-2 font-bold">₹{product.price}</p>

            <button onClick={() => addToCart(product)} className="mt-4 rounded bg-black px-4 py-2 text-white" >
                Add to Cart
            </button>
        </div>
    );
}