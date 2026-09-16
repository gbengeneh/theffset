"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { MarketplaceListing } from "@/lib/admin-types";

export type CartItem = {
  key: string;
  listing: MarketplaceListing;
  variant_id: number | null;
  quantity: number;
  purchase_type: "full" | "deposit";
  selected_options: Record<string, string>;
};

type CartValue = {
  items: CartItem[];
  count: number;
  add: (listing: MarketplaceListing, purchaseType?: "full" | "deposit", options?: Record<string, string>, variantId?: number | null) => void;
  updateQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartValue | null>(null);
const CART_KEY = "ffset_store_cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const stored = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]") as CartItem[];
        setItems(stored
          .filter((item) => item?.listing?.id)
          .map((item) => ({
            ...item,
            listing: { ...item.listing, variants: item.listing.variants ?? [] },
            variant_id: item.variant_id ?? null,
            selected_options: item.selected_options ?? {},
            key: item.key ?? String(item.listing.id),
          })));
      } catch {
        localStorage.removeItem(CART_KEY);
      }
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(CART_KEY, JSON.stringify(items));
  }, [items, ready]);

  const value = useMemo<CartValue>(() => ({
    items,
    count: items.reduce((total, item) => total + item.quantity, 0),
    add: (listing, purchase_type = "full", selected_options = {}, variant_id = null) => setItems((current) => {
      const optionKey = Object.entries(selected_options).sort().map(([key, option]) => `${key}:${option}`).join("|");
      const key = `${listing.id}:${purchase_type}:${optionKey}`;
      const found = current.find((item) => item.key === key);
      return found
        ? current.map((item) => item.key === key ? { ...item, quantity: purchase_type === "deposit" || listing.category.slug === "autos" ? 1 : item.quantity + 1 } : item)
        : [...current, { key, listing, variant_id, quantity: 1, purchase_type, selected_options }];
    }),
    updateQuantity: (key, quantity) => setItems((current) => current.map((item) => item.key === key ? { ...item, quantity: item.purchase_type === "deposit" || item.listing.category.slug === "autos" ? 1 : Math.max(1, Math.min(20, Number.isFinite(quantity) ? quantity : 1)) } : item)),
    remove: (key) => setItems((current) => current.filter((item) => item.key !== key)),
    clear: () => setItems([]),
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
