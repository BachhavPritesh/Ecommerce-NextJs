"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const cart = useCartStore((state) => state.cart);
  const fetchCart = useCartStore((state) => state.fetchCart);
  const hasLoaded = useCartStore((state) => state.hasLoaded);

  useEffect(() => {
    if (!hasLoaded) {
      fetchCart();
    }
  }, [fetchCart, hasLoaded]);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="border-b bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between p-4">
        <h2 className="text-xl font-bold">
          <Link href="/home">My Ecommerce Store</Link>
        </h2>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="rounded border px-3 py-1.5 text-sm md:hidden"
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>

        <ul className="hidden items-center gap-6 md:flex">
          <li>
            <Link href="/home" className="hover:underline">
              Home
            </Link>
          </li>
          <li>
            <Link href="/products" className="hover:underline">
              Products
            </Link>
          </li>
          <li>
            <Link href="/cart" className="hover:underline">
              Cart{totalItems > 0 ? ` (${totalItems})` : ""}
            </Link>
          </li>
          <li>
            <Link href="/orders" className="hover:underline">
              My Orders
            </Link>
          </li>
          <li>
            <Link href="/profile" className="hover:underline">
              Profile
            </Link>
          </li>
        </ul>
      </div>

      {menuOpen && (
        <ul className="flex flex-col gap-3 border-t px-4 py-3 md:hidden">
          <li>
            <Link
              href="/home"
              onClick={() => setMenuOpen(false)}
              className="block py-1 hover:underline"
            >
              Home
            </Link>
          </li>
          <li>
            <Link
              href="/products"
              onClick={() => setMenuOpen(false)}
              className="block py-1 hover:underline"
            >
              Products
            </Link>
          </li>
          <li>
            <Link
              href="/cart"
              onClick={() => setMenuOpen(false)}
              className="block py-1 hover:underline"
            >
              Cart{totalItems > 0 ? ` (${totalItems})` : ""}
            </Link>
          </li>
          <li>
            <Link
              href="/orders"
              onClick={() => setMenuOpen(false)}
              className="block py-1 hover:underline"
            >
              My Orders
            </Link>
          </li>
          <li>
            <Link
              href="/profile"
              onClick={() => setMenuOpen(false)}
              className="block py-1 hover:underline"
            >
              Profile
            </Link>
          </li>
        </ul>
      )}
    </nav>
  );
}
