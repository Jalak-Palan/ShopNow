import { z } from "zod";

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters"),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number")
    .max(20, "Phone number is too long"),
  addressLine: z.string().trim().min(5, "Address line must be at least 5 characters"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().min(2, "State is required"),
  pincode: z
    .string()
    .trim()
    .min(4, "Please enter a valid postal/PIN code")
    .max(12, "Postal/PIN code is too long"),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export const productFormSchema = z.object({
  name: z.string().trim().min(2, "Product name is required"),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  price: z.coerce.number().min(0.01, "Price must be greater than 0"),
  category: z.string().trim().min(2, "Category is required"),
  subcategory: z.string().trim().min(1, "Subcategory is required"),
  brand: z.string().trim().min(1, "Brand is required"),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  imagesText: z.string().trim().min(1, "At least one image URL is required"),
  variantsText: z.string().optional().default(""),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Rating must be 1 to 5").max(5, "Rating must be 1 to 5"),
  comment: z
    .string()
    .trim()
    .min(5, "Review comment must be at least 5 characters")
    .max(1000, "Review comment must be under 1000 characters"),
});

export type ReviewFormValues = z.infer<typeof reviewSchema>;

export const orderReasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, "Please provide a short reason (at least 3 characters)")
    .max(500, "Reason must be under 500 characters"),
});
