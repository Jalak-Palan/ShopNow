"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface StoreCartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock?: number;
}

interface CartStoreState {
  items: StoreCartItem[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  setItems: (items: StoreCartItem[]) => void;
  addItem: (item: Omit<StoreCartItem, "quantity"> & { quantity?: number }) => void;
  removeItem: (productId: string, variant?: string) => void;
  increaseQuantity: (productId: string, variant?: string) => void;
  decreaseQuantity: (productId: string, variant?: string) => void;
  clearCart: () => void;
}

function clampQty(qty: number, stock?: number): number {
  const safeQty = Math.max(1, Math.floor(qty));
  if (typeof stock === "number" && stock >= 0) {
    return Math.min(safeQty, Math.max(1, stock));
  }
  return safeQty;
}

export const useCartStore = create<CartStoreState>()(
  persist(
    (set) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      setItems: (items) =>
        set({
          items: items
            .filter((item) => item && item.productId && item.quantity >= 1)
            .map((item) => ({
              ...item,
              variant: item.variant || "Standard",
              quantity: clampQty(item.quantity, item.stock),
            })),
        }),
      addItem: (incoming) =>
        set((state) => {
          const variant = incoming.variant || "Standard";
          const addQty = Math.max(1, Math.floor(incoming.quantity ?? 1));
          const idx = state.items.findIndex(
            (i) => i.productId === incoming.productId && i.variant === variant
          );
          if (idx >= 0) {
            const next = [...state.items];
            const maxStock = incoming.stock ?? next[idx].stock;
            next[idx] = {
              ...next[idx],
              price: incoming.price,
              name: incoming.name,
              image: incoming.image || next[idx].image,
              stock: maxStock,
              quantity: clampQty(next[idx].quantity + addQty, maxStock),
            };
            return { items: next };
          }
          if (typeof incoming.stock === "number" && incoming.stock <= 0) {
            return state;
          }
          return {
            items: [
              ...state.items,
              {
                productId: incoming.productId,
                name: incoming.name,
                price: incoming.price,
                image: incoming.image,
                variant,
                stock: incoming.stock,
                quantity: clampQty(addQty, incoming.stock),
              },
            ],
          };
        }),
      removeItem: (productId, variant = "Standard") =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.variant === variant)
          ),
        })),
      increaseQuantity: (productId, variant = "Standard") =>
        set((state) => ({
          items: state.items.map((i) => {
            if (i.productId !== productId || i.variant !== variant) return i;
            if (typeof i.stock === "number" && i.quantity >= i.stock) return i;
            return { ...i, quantity: i.quantity + 1 };
          }),
        })),
      decreaseQuantity: (productId, variant = "Standard") =>
        set((state) => ({
          items: state.items.map((i) => {
            if (i.productId !== productId || i.variant !== variant) return i;
            return { ...i, quantity: Math.max(1, i.quantity - 1) };
          }),
        })),
      clearCart: () => set({ items: [] }),
    }),
    {
      name: "shopnow-cart-storage",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
      partialize: (state) => ({ items: state.items }),
    }
  )
);
