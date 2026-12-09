"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

export type AdminProductRow = {
  _id: string;
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  rating: number;
  isActive: boolean;
  image: string;
};

type AdminProductsClientProps = {
  products: AdminProductRow[];
  page: number;
  totalPages: number;
  total: number;
  initialSearch: string;
  initialCategory: string;
};

const CATEGORIES = [
  "All",
  "Electronics",
  "Fashion",
  "Home & Kitchen",
  "Accessories",
];

export default function AdminProductsClient({
  products,
  page,
  totalPages,
  total,
  initialSearch,
  initialCategory,
}: AdminProductsClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory || "All");
  const [deleteTarget, setDeleteTarget] = useState<AdminProductRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const navigateWithParams = (nextSearch: string, nextCategory: string, nextPage: number) => {
    const params = new URLSearchParams();
    if (nextSearch.trim()) params.set("search", nextSearch.trim());
    if (nextCategory && nextCategory !== "All") params.set("category", nextCategory);
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    router.push(qs ? `/admin/products?${qs}` : "/admin/products");
  };

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateWithParams(search, category, 1);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setFeedback(null);

    try {
      const response = await fetch(`/api/admin/products/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const result = await response.json();

      if (!response.ok) {
        setFeedback({
          type: "error",
          text: result.message || "Failed to delete product",
        });
      } else {
        setFeedback({
          type: "success",
          text: result.message || "Product removed",
        });
        router.refresh();
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while deleting product",
      });
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  const currentQuery = searchParams.toString();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Products</h1>
          <p className="text-sm text-slate-500">
            {total} total product{total === 1 ? "" : "s"}
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          + Add Product
        </Link>
      </div>

      {feedback && (
        <div
          className={`rounded-lg border p-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <form
        onSubmit={handleFilterSubmit}
        className="flex flex-wrap items-center gap-3 rounded-xl border bg-white p-4 shadow-sm"
      >
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name..."
          className="min-w-52 flex-1 rounded-lg border px-3 py-2 text-sm"
        />

        <select
          value={category}
          onChange={(e) => {
            const nextCat = e.target.value;
            setCategory(nextCat);
            navigateWithParams(search, nextCat, 1);
          }}
          className="rounded-lg border bg-white px-3 py-2 text-sm"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          Search
        </button>

        {currentQuery && (
          <Link
            href="/admin/products"
            onClick={() => {
              setSearch("");
              setCategory("All");
            }}
            className="rounded-lg border px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            Reset
          </Link>
        )}
      </form>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        {products.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No products found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {products.map((product) => (
                  <tr key={product._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-11 w-11 shrink-0 rounded-lg border object-cover"
                        />
                        <div>
                          <p className="font-semibold text-slate-900">
                            {product.name}
                          </p>
                          <p className="text-xs text-slate-400">
                            ID #{product.id}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {product.category}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      ₹{product.price}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          product.stock <= 5
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {product.rating.toFixed(1)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          product.isActive
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <Link
                          href={`/admin/products/${product._id}/edit`}
                          className="rounded border px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          className="rounded border border-red-200 bg-red-50 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => navigateWithParams(search, category, page - 1)}
              className="rounded-lg border bg-white px-3 py-1.5 text-sm disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => navigateWithParams(search, category, page + 1)}
              className="rounded-lg border bg-white px-3 py-1.5 text-sm disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
            <h2 className="text-lg font-bold text-slate-900">
              Delete Product?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold">{deleteTarget.name}</span>? If
              this product is part of any existing order, it will be soft-deleted
              (set to Inactive) to preserve order history.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteConfirm}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
