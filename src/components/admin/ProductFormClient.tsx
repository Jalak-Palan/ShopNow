"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productFormSchema, type ProductFormValues } from "@/lib/schemas";

interface ProductFormClientProps {
  mode: "create" | "edit";
  initialValues?: Partial<ProductFormValues>;
  onSubmitAction: (
    values: ProductFormValues
  ) => Promise<{ success: boolean; error?: string; productId?: string }>;
}

export default function ProductFormClient({
  mode,
  initialValues,
  onSubmitAction,
}: ProductFormClientProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema) as never,
    defaultValues: {
      name: initialValues?.name ?? "",
      description: initialValues?.description ?? "",
      price: initialValues?.price ?? 0,
      category: initialValues?.category ?? "",
      subcategory: initialValues?.subcategory ?? "general",
      brand: initialValues?.brand ?? "",
      stock: initialValues?.stock ?? 10,
      imagesText: initialValues?.imagesText ?? "",
      variantsText: initialValues?.variantsText ?? "",
      isFeatured: initialValues?.isFeatured ?? false,
      isActive: initialValues?.isActive ?? true,
    },
  });

  async function onSubmit(values: ProductFormValues) {
    setServerError("");
    const res = await onSubmitAction(values);
    if (!res.success) {
      setServerError(res.error || "Failed to save product.");
      return;
    }
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <div className="card-box" style={{ maxWidth: "780px" }}>
      {serverError && <div className="auth-error">{serverError}</div>}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group">
          <label htmlFor="prod-name">Product Name</label>
          <input
            id="prod-name"
            {...register("name")}
            placeholder="e.g. Studio Wireless Headphones"
          />
          {errors.name && <p className="field-error">{errors.name.message}</p>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="prod-category">Category</label>
            <input
              id="prod-category"
              {...register("category")}
              placeholder="e.g. electronics"
            />
            {errors.category && (
              <p className="field-error">{errors.category.message}</p>
            )}
          </div>
          <div className="form-group">
            <label htmlFor="prod-subcategory">Subcategory</label>
            <input
              id="prod-subcategory"
              {...register("subcategory")}
              placeholder="e.g. audio"
            />
            {errors.subcategory && (
              <p className="field-error">{errors.subcategory.message}</p>
            )}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="prod-brand">Brand</label>
            <input
              id="prod-brand"
              {...register("brand")}
              placeholder="e.g. Sony"
            />
            {errors.brand && <p className="field-error">{errors.brand.message}</p>}
          </div>
          <div className="form-group">
            <label htmlFor="prod-price">Price ($)</label>
            <input
              id="prod-price"
              type="number"
              step="0.01"
              min="0"
              {...register("price")}
            />
            {errors.price && <p className="field-error">{errors.price.message}</p>}
          </div>
          <div className="form-group">
            <label htmlFor="prod-stock">Stock</label>
            <input
              id="prod-stock"
              type="number"
              min="0"
              step="1"
              {...register("stock")}
            />
            {errors.stock && <p className="field-error">{errors.stock.message}</p>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="prod-description">Description</label>
          <textarea
            id="prod-description"
            rows={4}
            {...register("description")}
            placeholder="Describe key specs, materials, and highlights..."
          />
          {errors.description && (
            <p className="field-error">{errors.description.message}</p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="prod-images">Image URLs (one per line or comma-separated)</label>
          <textarea
            id="prod-images"
            rows={3}
            {...register("imagesText")}
            placeholder="https://cdn.dummyjson.com/product-images/..."
          />
          {errors.imagesText && (
            <p className="field-error">{errors.imagesText.message}</p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="prod-variants">
            Variants (optional, one per line as <code>Name: Option1, Option2</code>)
          </label>
          <textarea
            id="prod-variants"
            rows={2}
            {...register("variantsText")}
            placeholder="Color: Silver, Midnight Black"
          />
        </div>

        <div style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
          <label className="checkbox-row" style={{ margin: 0 }}>
            <input type="checkbox" {...register("isFeatured")} /> Featured Product
          </label>
          <label className="checkbox-row" style={{ margin: 0 }}>
            <input type="checkbox" {...register("isActive")} /> Active (visible on storefront)
          </label>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button type="submit" disabled={isSubmitting} className="btn btn-primary">
            {isSubmitting
              ? "Saving..."
              : mode === "create"
                ? "Create Product"
                : "Save Changes"}
          </button>
          <Link href="/admin/products" className="btn">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
