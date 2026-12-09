"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const CATEGORIES = ["Electronics", "Fashion", "Home & Kitchen", "Accessories"];

const productFormSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters"),
  description: z
    .string()
    .trim()
    .min(5, "Description must be at least 5 characters"),
  price: z.coerce.number().positive("Price must be greater than 0"),
  category: z.string().trim().min(2, "Category is required"),
  subCategory: z.string().trim().optional().default(""),
  brand: z.string().trim().optional().default(""),
  imagesText: z
    .string()
    .trim()
    .min(1, "At least one image URL is required"),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  variantsText: z.string().optional().default(""),
  isActive: z.boolean().default(true),
});

type ProductFormInput = z.input<typeof productFormSchema>;
type ProductFormValues = z.output<typeof productFormSchema>;

export type InitialProductData = {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  subCategory?: string;
  brand?: string;
  images: string[];
  stock: number;
  variants?: Array<{ name: string; value: string }>;
  isActive: boolean;
};

export default function ProductForm({
  mode,
  initialData,
}: {
  mode: "create" | "edit";
  initialData?: InitialProductData;
}) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      description: initialData?.description ?? "",
      price: initialData?.price ?? 0,
      category: initialData?.category ?? "Electronics",
      subCategory: initialData?.subCategory ?? "",
      brand: initialData?.brand ?? "",
      imagesText: initialData?.images?.join("\n") ?? "",
      stock: initialData?.stock ?? 10,
      variantsText:
        initialData?.variants
          ?.map((v) => `${v.name}: ${v.value}`)
          .join("\n") ?? "",
      isActive: initialData?.isActive ?? true,
    },
  });

  const onSubmit = async (data: ProductFormValues) => {
    setServerError("");
    setSuccessMessage("");

    const images = data.imagesText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (images.length === 0) {
      setServerError("Please enter at least one valid image URL.");
      return;
    }

    const variants = (data.variantsText || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [namePart, ...rest] = line.split(":");
        return {
          name: (namePart || "").trim(),
          value: rest.join(":").trim(),
        };
      })
      .filter((v) => v.name && v.value);

    const payload = {
      name: data.name,
      description: data.description,
      price: data.price,
      category: data.category,
      subCategory: data.subCategory,
      brand: data.brand,
      images,
      stock: data.stock,
      variants,
      isActive: data.isActive,
    };

    try {
      const url =
        mode === "create"
          ? "/api/admin/products"
          : `/api/admin/products/${initialData?._id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        setServerError(result.message || "Failed to save product");
        return;
      }

      setSuccessMessage(
        mode === "create"
          ? "Product created successfully!"
          : "Product updated successfully!"
      );

      setTimeout(() => {
        router.push("/admin/products");
        router.refresh();
      }, 700);
    } catch {
      setServerError("Something went wrong while saving the product.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-xl border bg-white p-6 shadow-sm"
    >
      {serverError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {serverError}
        </div>
      )}

      {successMessage && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          {successMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Product Name *
          </label>
          <input
            {...register("name")}
            type="text"
            placeholder="e.g. Wireless Headphones"
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Brand
          </label>
          <input
            {...register("brand")}
            type="text"
            placeholder="e.g. Sony"
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Category *
          </label>
          <select
            {...register("category")}
            className="w-full rounded-lg border bg-white px-3 py-2 text-sm"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1 text-xs text-red-600">
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Subcategory
          </label>
          <input
            {...register("subCategory")}
            type="text"
            placeholder="e.g. Audio, Footwear"
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Price (₹) *
          </label>
          <input
            {...register("price")}
            type="number"
            step="0.01"
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
          {errors.price && (
            <p className="mt-1 text-xs text-red-600">{errors.price.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Stock Quantity *
          </label>
          <input
            {...register("stock")}
            type="number"
            className="w-full rounded-lg border px-3 py-2 text-sm"
          />
          {errors.stock && (
            <p className="mt-1 text-xs text-red-600">{errors.stock.message}</p>
          )}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Description *
        </label>
        <textarea
          {...register("description")}
          rows={4}
          placeholder="Describe the product..."
          className="w-full rounded-lg border px-3 py-2 text-sm"
        />
        {errors.description && (
          <p className="mt-1 text-xs text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Image URLs * (one URL per line or comma-separated)
        </label>
        <textarea
          {...register("imagesText")}
          rows={3}
          placeholder="https://images.unsplash.com/..."
          className="w-full rounded-lg border px-3 py-2 font-mono text-xs"
        />
        {errors.imagesText && (
          <p className="mt-1 text-xs text-red-600">
            {errors.imagesText.message}
          </p>
        )}
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          Variants (optional, one per line as <code>Name: Value</code>)
        </label>
        <textarea
          {...register("variantsText")}
          rows={2}
          placeholder={"Color: Black\nSize: M"}
          className="w-full rounded-lg border px-3 py-2 font-mono text-xs"
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          {...register("isActive")}
          id="isActive"
          type="checkbox"
          className="h-4 w-4 rounded border-slate-300"
        />
        <label htmlFor="isActive" className="text-sm font-medium text-slate-700">
          Active (visible on storefront)
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:opacity-50"
        >
          {isSubmitting
            ? "Saving..."
            : mode === "create"
              ? "Create Product"
              : "Save Changes"}
        </button>

        <Link
          href="/admin/products"
          className="rounded-lg border px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
