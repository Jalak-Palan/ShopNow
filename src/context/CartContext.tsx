"use client";

import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";

export type CartItem = {
  id: string | number;
  title: string;
  price: number;
  thumbnail: string;
  category: string;
  quantity: number;
};

export type NewCartItem = Omit<CartItem, "quantity">;

export type PlacedOrder = {
  id: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: string;
};

type CartContextValue = {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  isHydrated: boolean;
  addItem: (item: NewCartItem, quantity?: number) => void;
  increase: (id: string | number) => void;
  decrease: (id: string | number) => void;
  remove: (id: string | number) => void;
  clearCart: () => void;
  checkout: () => Promise<PlacedOrder>;
  refreshCart: () => Promise<void>;
};

const STORAGE_KEY = "shopnow_cart";

const CartContext = createContext<CartContextValue | null>(null);

function saveLocalCache(items: CartItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items)) {
          setItems(data.items);
          saveLocalCache(data.items);
          setIsHydrated(true);
          return;
        }
      }
    } catch {
      // Fallback to localStorage cache if network fails
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore parse errors
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/cart", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data && Array.isArray(data.items)) {
          setItems(data.items);
          saveLocalCache(data.items);
        }
      })
      .catch(() => {
        // Ignore and fallback below
      })
      .finally(() => {
        if (active) setIsHydrated(true);
      });

    return () => {
      active = false;
    };
  }, [pathname]);

  const addItem = useCallback((item: NewCartItem, quantity = 1) => {
    const qty = Math.max(1, Math.floor(quantity));

    setItems((prev) => {
      const existing = prev.find((entry) => String(entry.id) === String(item.id));
      const next = existing
        ? prev.map((entry) =>
            String(entry.id) === String(item.id)
              ? { ...entry, quantity: entry.quantity + qty }
              : entry
          )
        : [...prev, { ...item, quantity: qty }];
      saveLocalCache(next);
      return next;
    });

    fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...item, quantity: qty }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.items)) {
          setItems(data.items);
          saveLocalCache(data.items);
        }
      })
      .catch(() => {});
  }, []);

  const increase = useCallback((id: string | number) => {
    setItems((prev) => {
      const next = prev.map((item) =>
        String(item.id) === String(id) ? { ...item, quantity: item.quantity + 1 } : item
      );
      saveLocalCache(next);
      return next;
    });

    fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "increase" }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.items)) {
          setItems(data.items);
          saveLocalCache(data.items);
        }
      })
      .catch(() => {});
  }, []);

  const decrease = useCallback((id: string | number) => {
    setItems((prev) => {
      const next = prev
        .map((item) =>
          String(item.id) === String(id) ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0);
      saveLocalCache(next);
      return next;
    });

    fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "decrease" }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.items)) {
          setItems(data.items);
          saveLocalCache(data.items);
        }
      })
      .catch(() => {});
  }, []);

  const remove = useCallback((id: string | number) => {
    setItems((prev) => {
      const next = prev.filter((item) => String(item.id) !== String(id));
      saveLocalCache(next);
      return next;
    });

    fetch(`/api/cart?id=${encodeURIComponent(String(id))}`, {
      method: "DELETE",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.items)) {
          setItems(data.items);
          saveLocalCache(data.items);
        }
      })
      .catch(() => {});
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    saveLocalCache([]);

    fetch("/api/cart", { method: "DELETE" }).catch(() => {});
  }, []);

  const checkout = useCallback(async (): Promise<PlacedOrder> => {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to place order");
    }
    setItems([]);
    saveLocalCache([]);
    return data.order as PlacedOrder;
  }, [items]);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalItems,
      subtotal,
      isHydrated,
      addItem,
      increase,
      decrease,
      remove,
      clearCart,
      checkout,
      refreshCart,
    }),
    [
      items,
      totalItems,
      subtotal,
      isHydrated,
      addItem,
      increase,
      decrease,
      remove,
      clearCart,
      checkout,
      refreshCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
