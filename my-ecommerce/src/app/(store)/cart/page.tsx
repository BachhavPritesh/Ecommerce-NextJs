"use client";

import { useEffect } from "react";
import { useCartStore } from "@/store/cartStore";
import Link from "next/link";

const CartScreen = () => {
  const cart = useCartStore((state) => state.cart);
  const isLoading = useCartStore((state) => state.isLoading);
  const hasLoaded = useCartStore((state) => state.hasLoaded);
  const error = useCartStore((state) => state.error);

  const fetchCart = useCartStore((state) => state.fetchCart);
  const increaseQuantity = useCartStore((state) => state.increaseQuantity);
  const decreaseQuantity = useCartStore((state) => state.decreaseQuantity);
  const removeFromCart = useCartStore((state) => state.removeFromCart);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="mb-6 text-3xl font-bold">Shopping Cart</h1>

      {error && (
        <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {isLoading && !hasLoaded ? (
        <p className="text-gray-600">Loading your cart...</p>
      ) : cart.length === 0 ? (
        <div className="rounded-lg border p-8 text-center">
          <p className="mb-4 text-lg text-gray-600">Your Cart is Empty</p>
          <Link
            href="/products"
            className="inline-block rounded bg-black px-6 py-3 text-white transition hover:bg-gray-800"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {cart.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-24 w-24 shrink-0 rounded object-cover"
                />

                <div className="flex-1">
                  <Link
                    href={`/products/${item.id}`}
                    className="text-lg font-semibold hover:underline"
                  >
                    {item.name}
                  </Link>

                  <p className="text-gray-600">Price: ₹{item.price}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => decreaseQuantity(item.id)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="rounded border px-3 py-1 hover:bg-gray-100"
                    >
                      -
                    </button>

                    <span className="min-w-6 text-center font-medium">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() => increaseQuantity(item.id)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="rounded border px-3 py-1 hover:bg-gray-100"
                    >
                      +
                    </button>

                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="rounded bg-red-600 px-3 py-1.5 text-sm text-white transition hover:bg-red-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <p className="text-lg font-semibold sm:text-right">
                  ₹{item.price * item.quantity}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t pt-6 sm:flex-row sm:items-center">
            <h2 className="text-2xl font-bold">Total: ₹{totalPrice}</h2>

            <Link
              href="/checkout"
              className="inline-block rounded bg-black px-6 py-3 text-white transition hover:bg-gray-800"
            >
              Proceed To Checkout
            </Link>
          </div>
        </>
      )}
    </div>
  );
};

export default CartScreen;
