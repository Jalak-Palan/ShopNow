"use server";

import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/db";
import { requireAdminOrThrow } from "@/lib/auth/session";
import { productFormSchema, type ProductFormValues } from "@/lib/schemas";
import Product, { type IProductVariant } from "@/models/product";
import Order from "@/models/order";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseImages(imagesText: string): string[] {
  return imagesText
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseVariants(variantsText: string): IProductVariant[] {
  if (!variantsText.trim()) return [];
  return variantsText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [namePart, optionsPart] = line.split(":");
      const name = (namePart || "Option").trim();
      const options = (optionsPart || "")
        .split(",")
        .map((o) => o.trim())
        .filter(Boolean);
      return { name, options };
    })
    .filter((v) => v.options.length > 0);
}

export async function createProductAction(
  values: ProductFormValues
): Promise<{ success: boolean; productId?: string; error?: string }> {
  try {
    await requireAdminOrThrow();
  } catch {
    return { success: false, error: "Forbidden: Admin access required." };
  }

  const parsed = productFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid product data.",
    };
  }

  await connectToDatabase();

  const images = parseImages(parsed.data.imagesText);
  if (images.length === 0) {
    return { success: false, error: "Please provide at least one valid image URL." };
  }

  const baseSlug = slugify(parsed.data.name) || "product";
  const existingSlug = await Product.findOne({ slug: baseSlug }).lean();
  const slug = existingSlug
    ? `${baseSlug}-${Date.now().toString(36)}`
    : baseSlug;

  const product = await Product.create({
    name: parsed.data.name,
    slug,
    description: parsed.data.description,
    price: parsed.data.price,
    category: slugify(parsed.data.category),
    subcategory: slugify(parsed.data.subcategory) || "general",
    brand: parsed.data.brand,
    images,
    variants: parseVariants(parsed.data.variantsText || ""),
    stock: parsed.data.stock,
    isFeatured: parsed.data.isFeatured,
    isActive: parsed.data.isActive,
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");

  return { success: true, productId: String(product._id) };
}

export async function updateProductAction(
  productId: string,
  values: ProductFormValues
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdminOrThrow();
  } catch {
    return { success: false, error: "Forbidden: Admin access required." };
  }

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return { success: false, error: "Invalid product ID." };
  }

  const parsed = productFormSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Invalid product data.",
    };
  }

  await connectToDatabase();

  const images = parseImages(parsed.data.imagesText);
  if (images.length === 0) {
    return { success: false, error: "Please provide at least one image URL." };
  }

  const updated = await Product.findByIdAndUpdate(
    productId,
    {
      $set: {
        name: parsed.data.name,
        description: parsed.data.description,
        price: parsed.data.price,
        category: slugify(parsed.data.category),
        subcategory: slugify(parsed.data.subcategory) || "general",
        brand: parsed.data.brand,
        images,
        variants: parseVariants(parsed.data.variantsText || ""),
        stock: parsed.data.stock,
        isFeatured: parsed.data.isFeatured,
        isActive: parsed.data.isActive,
      },
    },
    { new: true }
  );

  if (!updated) {
    return { success: false, error: "Product not found." };
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${productId}`);
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");

  return { success: true };
}

export async function deleteProductAction(
  productId: string
): Promise<{ success: boolean; softDeleted?: boolean; error?: string }> {
  try {
    await requireAdminOrThrow();
  } catch {
    return { success: false, error: "Forbidden: Admin access required." };
  }

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return { success: false, error: "Invalid product ID." };
  }

  await connectToDatabase();

  const hasOrders = await Order.exists({ "items.productId": productId });
  if (hasOrders) {
    await Product.findByIdAndUpdate(productId, { $set: { isActive: false } });
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    return { success: true, softDeleted: true };
  }

  await Product.findByIdAndDelete(productId);
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  return { success: true, softDeleted: false };
}
