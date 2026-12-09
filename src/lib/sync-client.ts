"use client";

import { useCartStore, type StoreCartItem } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export async function syncAfterLogin() {
  const localItems = useCartStore.getState().items;
  const localWishlist = useWishlistStore.getState().productIds;

  try {
    const cartRes = await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: localItems, mode: "merge" }),
    });
    if (cartRes.ok) {
      const data = await cartRes.json();
      if (Array.isArray(data.items)) {
        useCartStore.getState().setItems(data.items as StoreCartItem[]);
      }
    }
  } catch {
    // Keep local cart if sync fails transiently
  }

  try {
    const wishRes = await fetch("/api/wishlist", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productIds: localWishlist, mode: "merge" }),
    });
    if (wishRes.ok) {
      const data = await wishRes.json();
      if (Array.isArray(data.productIds)) {
        useWishlistStore.getState().setProductIds(data.productIds);
      }
    }
  } catch {
    // Keep local wishlist
  }
}

export async function pushCartToServer(items: StoreCartItem[]) {
  try {
    const res = await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items, mode: "replace" }),
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.items)) {
        useCartStore.getState().setItems(data.items as StoreCartItem[]);
      }
    }
  } catch {
    // Guest or offline fallback
  }
}

export async function pushWishlistToServer(productIds: string[]) {
  try {
    await fetch("/api/wishlist", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productIds, mode: "replace" }),
    });
  } catch {
    // Guest or offline fallback
  }
}
