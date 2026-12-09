"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCartStore } from "@/store/cartStore";
import {
  checkoutSchema,
  type CheckoutFormData,
} from "@/lib/validations/checkout";

type OrderConfirmation = {
  orderId: string;
  totalPrice: number;
  customerName: string;
};

const CheckOutPage = () => {
  const cart = useCartStore((state) => state.cart);
  const isLoading = useCartStore((state) => state.isLoading);
  const hasLoaded = useCartStore((state) => state.hasLoaded);
  const fetchCart = useCartStore((state) => state.fetchCart);
  const clearCart = useCartStore((state) => state.clearCart);

  const [serverError, setServerError] = useState("");
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(
    null
  );

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
  });

  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const onSubmit = async (data: CheckoutFormData) => {
    setServerError("");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        setServerError(result.message || "Failed to place order");
        return;
      }

      clearCart();
      setConfirmation({
        orderId: result.orderId,
        totalPrice: result.totalPrice ?? totalPrice,
        customerName: data.customerName,
      });
    } catch {
      setServerError(
        "Unable to place your order right now. Please try again."
      );
    }
  };

  if (confirmation) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <div className="rounded-lg border border-green-200 bg-green-50 p-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-green-800">
            Order Placed Successfully!
          </h1>
          <p className="mb-4 text-gray-700">
            Thank you, <span className="font-semibold">{confirmation.customerName}</span>. Your order has been received.
          </p>

          <div className="mb-6 rounded border bg-white p-4 text-left">
            <p className="text-sm text-gray-500">Order ID</p>
            <p className="font-mono text-base font-semibold break-all">
              {confirmation.orderId}
            </p>
            <p className="mt-3 text-sm text-gray-500">Total Amount</p>
            <p className="text-lg font-bold">₹{confirmation.totalPrice}</p>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href={`/orders/${confirmation.orderId}`}
              className="rounded bg-black px-5 py-2.5 text-white transition hover:bg-gray-800"
            >
              View Order Details
            </Link>
            <Link
              href="/orders"
              className="rounded border border-black px-5 py-2.5 text-black transition hover:bg-gray-100"
            >
              My Orders
            </Link>
            <Link
              href="/products"
              className="rounded border px-5 py-2.5 text-gray-700 transition hover:bg-gray-100"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl p-6">
      <h1 className="mb-6 text-3xl font-bold">Checkout</h1>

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
          <h2 className="mb-4 text-xl font-semibold">Delivery Information</h2>

          {serverError && (
            <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <input
                {...register("customerName")}
                type="text"
                placeholder="Full Name"
                className="w-full rounded border p-3"
              />
              {errors.customerName && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.customerName.message}
                </p>
              )}
            </div>

            <div>
              <input
                {...register("email")}
                type="email"
                placeholder="Email Address"
                className="w-full rounded border p-3"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <input
                {...register("phone")}
                type="tel"
                placeholder="Phone Number"
                className="w-full rounded border p-3"
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <textarea
                {...register("address")}
                placeholder="Delivery Address"
                className="w-full rounded border p-3"
                rows={4}
              />
              {errors.address && (
                <p className="mt-1 text-sm text-red-500">
                  {errors.address.message}
                </p>
              )}
            </div>

            <div className="w-full rounded-lg border p-5">
              <h2 className="mb-5 text-xl font-bold">Order Summary</h2>

              <div className="space-y-5">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex w-full items-center gap-4"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-20 w-20 shrink-0 rounded-lg object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-sm text-gray-500">
                        Quantity: {item.quantity}
                      </p>
                    </div>

                    <p className="shrink-0 text-right font-semibold">
                      ₹{item.price * item.quantity}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-5 border-t pt-4">
                <div className="flex justify-between">
                  <h3 className="text-xl font-bold">Total</h3>
                  <p className="text-xl font-bold">₹{totalPrice}</p>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded bg-black p-3 text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Placing Order..." : "Place Order"}
            </button>
          </form>
        </>
      )}
    </div>
  );
};

export default CheckOutPage;
