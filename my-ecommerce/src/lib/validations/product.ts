import { z } from "zod";

export const productVariantSchema = z.object({
  name: z.string().trim().min(1, "Variant name is required"),
  value: z.string().trim().min(1, "Variant value is required"),
  price: z.number().nonnegative().optional(),
  stock: z.number().int().nonnegative().optional(),
});

export const adminProductSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters"),
  description: z
    .string()
    .trim()
    .min(5, "Description must be at least 5 characters"),
  price: z.number().positive("Price must be greater than 0"),
  category: z.string().trim().min(2, "Category is required"),
  subCategory: z.string().trim().optional().default(""),
  brand: z.string().trim().optional().default(""),
  images: z
    .array(z.string().trim().url("Each image must be a valid URL"))
    .min(1, "At least one valid image URL is required"),
  stock: z.number().int().min(0, "Stock cannot be negative"),
  variants: z.array(productVariantSchema).optional().default([]),
  isActive: z.boolean().default(true),
});

export type AdminProductInput = z.infer<typeof adminProductSchema>;
