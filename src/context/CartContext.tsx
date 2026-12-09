"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import { useCartStore, type StoreCartItem } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { pushCartToServer, pushWishlistToServer } from "@/lib/sync-client";
import { calculateOrderTotals } from "@/lib/pricing";

export type CartItem = StoreCartItem;

type CartContextValue = {
  items: StoreCartItem[];
  totalItems: number;
  subtotal: number;
  shippingFee: number;
  tax: number;
  total: number;
  isHydrated: boolean;
  isAuthenticated: boolean;
  addItem: (
    item: Omit<StoreCartItem, "quantity"> & { quantity?: number }
  ) => void;
  increase: (productId: string, variant?: string) => void;
  decrease: (productId: string, variant?: string) => void;
  remove: (productId: string, variant?: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => boolean;
  refreshSessionAndCart: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const refreshSessionAndCart = useCallback(async () => {
    try {
      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      const meData = meRes.ok ? await meRes.json() : { user: null };
      const loggedIn = Boolean(meData?.user);
      setIsAuthenticated(loggedIn);

      if (loggedIn) {
        const [cartRes, wishRes] = await Promise.all([
          fetch("/api/cart", { cache: "no-store" }),
          fetch("/api/wishlist", { cache: "no-store" }),
        ]);
        if (cartRes.ok) {
          const cartData = await cartRes.json();
          if (Array.isArray(cartData.items)) {
            useCartStore.getState().setItems(cartData.items);
          }
        }
        if (wishRes.ok) {
          const wishData = await wishRes.json();
          if (Array.isArray(wishData.productIds)) {
            useWishlistStore.getState().setProductIds(wishData.productIds);
          }
        }
      }
    } catch {
      // Ignore transient fetch errors
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then(async (meData) => {
        if (!active) return;
        const loggedIn = Boolean(meData?.user);
        setIsAuthenticated(loggedIn);

        if (loggedIn) {
          const [cartRes, wishRes] = await Promise.all([
            fetch("/api/cart", { cache: "no-store" }),
            fetch("/api/wishlist", { cache: "no-store" }),
          ]);
          if (!active) return;
          if (cartRes.ok) {
            const cartData = await cartRes.json();
            if (Array.isArray(cartData.items)) {
              useCartStore.getState().setItems(cartData.items);
            }
          }
          if (wishRes.ok) {
            const wishData = await wishRes.json();
            if (Array.isArray(wishData.productIds)) {
              useWishlistStore.getState().setProductIds(wishData.productIds);
            }
          }
        }
      })
      .catch(() => {
        // Ignore transient fetch errors
      });

    return () => {
      active = false;
    };
  }, [pathname]);

  const addItem = useCallback(
    (item: Omit<StoreCartItem, "quantity"> & { quantity?: number }) => {
      useCartStore.getState().addItem(item);
      if (isAuthenticated) {
        void pushCartToServer(useCartStore.getState().items);
      }
    },
    [isAuthenticated]
  );

  const increase = useCallback(
    (productId: string, variant = "Standard") => {
      useCartStore.getState().increaseQuantity(productId, variant);
      if (isAuthenticated) {
        void pushCartToServer(useCartStore.getState().items);
      }
    },
    [isAuthenticated]
  );

  const decrease = useCallback(
    (productId: string, variant = "Standard") => {
      useCartStore.getState().decreaseQuantity(productId, variant);
      if (isAuthenticated) {
        void pushCartToServer(useCartStore.getState().items);
      }
    },
    [isAuthenticated]
  );

  const remove = useCallback(
    (productId: string, variant = "Standard") => {
      useCartStore.getState().removeItem(productId, variant);
      if (isAuthenticated) {
        void pushCartToServer(useCartStore.getState().items);
      }
    },
    [isAuthenticated]
  );

  const clearCart = useCallback(() => {
    useCartStore.getState().clearCart();
    if (isAuthenticated) {
      void fetch("/api/cart", { method: "DELETE" });
    }
  }, [isAuthenticated]);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const added = useWishlistStore.getState().toggle(productId);
      if (isAuthenticated) {
        void pushWishlistToServer(useWishlistStore.getState().productIds);
      }
      return added;
    },
    [isAuthenticated]
  );

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const { subtotal, shippingFee, tax, total } = calculateOrderTotals(items);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        shippingFee,
        tax,
        total,
        isHydrated: hasHydrated,
        isAuthenticated,
        addItem,
        increase,
        decrease,
        remove,
        clearCart,
        toggleWishlist,
        refreshSessionAndCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
