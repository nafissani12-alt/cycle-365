"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  bikeId: number;
  name: string;
  brand: string;
  price: number; // 0 = Price on Request
  image?: string;
  qty: number;
};

type CartContextType = {
  items: CartItem[];
  count: number;
  total: number;
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  removeItem: (bikeId: number) => void;
  setQty: (bikeId: number, qty: number) => void;
  clear: () => void;
  ready: boolean;
};

const CartContext = createContext<CartContextType | null>(null);
const KEY = "cycle365-cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed.filter((i) => i && typeof i.bikeId === "number"));
      }
    } catch { /* ignore */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ }
    }
  }, [items, ready]);

  const addItem = useCallback((item: Omit<CartItem, "qty">, qty = 1) => {
    setItems((prev) => {
      const ex = prev.find((i) => i.bikeId === item.bikeId);
      if (ex) return prev.map((i) => (i.bikeId === item.bikeId ? { ...i, qty: i.qty + qty } : i));
      return [...prev, { ...item, qty }];
    });
  }, []);

  const removeItem = useCallback((bikeId: number) => {
    setItems((prev) => prev.filter((i) => i.bikeId !== bikeId));
  }, []);

  const setQty = useCallback((bikeId: number, qty: number) => {
    setItems((prev) =>
      qty <= 0 ? prev.filter((i) => i.bikeId !== bikeId) : prev.map((i) => (i.bikeId === bikeId ? { ...i, qty } : i))
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const { count, total } = useMemo(() => ({
    count: items.reduce((s, i) => s + i.qty, 0),
    total: items.reduce((s, i) => s + i.price * i.qty, 0),
  }), [items]);

  const value = useMemo(() => ({ items, count, total, addItem, removeItem, setQty, clear, ready }),
    [items, count, total, addItem, removeItem, setQty, clear, ready]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextType {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

export function formatBDT(n: number): string {
  return `৳${n.toLocaleString("en-BD")}`;
}
