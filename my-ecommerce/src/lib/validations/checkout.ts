import { z } from "zod";

export const checkoutSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(3, "Name must be at least 3 characters"),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email address"),

  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{10,15}$/, "Enter a valid phone number (10-15 digits)"),

  address: z
    .string()
    .trim()
    .min(10, "Please enter a complete address (at least 10 characters)"),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;
