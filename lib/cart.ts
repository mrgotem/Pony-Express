"use client";

import { useCallback, useEffect, useState } from "react";

const CART_KEY = "ponyexpress.cart.v1";

export type CartLine = {
  productId: string;
  storeId: string;
  name: string;
  brand: string | null;
  sizeLbs: number;
  unitPriceCents: number;
  qty: number;
  imageUrl: string | null;
};

export type Cart = {
  lines: CartLine[];
  storeId: string | null;
};

const empty: Cart = { lines: [], storeId: null };

function readCart(): Cart {
  if (typeof window === "undefined") return empty;
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Cart;
    if (!parsed.lines) return empty;
    return parsed;
  } catch {
    return empty;
  }
}

function writeCart(cart: Cart) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent("ponyexpress:cart"));
}

export function clearCart() {
  writeCart(empty);
}

export function useCart() {
  const [cart, setCart] = useState<Cart>(empty);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setCart(readCart());
    setHydrated(true);
    const handler = () => setCart(readCart());
    window.addEventListener("ponyexpress:cart", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("ponyexpress:cart", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  const add = useCallback((line: Omit<CartLine, "qty">, qty = 1) => {
    const current = readCart();
    if (current.storeId && current.storeId !== line.storeId) {
      const confirmed =
        typeof window !== "undefined"
          ? window.confirm(
              "Your cart has items from another feed store. Replace with this store's items?",
            )
          : false;
      if (!confirmed) return;
      const next: Cart = {
        storeId: line.storeId,
        lines: [{ ...line, qty }],
      };
      writeCart(next);
      return;
    }
    const existing = current.lines.find((l) => l.productId === line.productId);
    let lines: CartLine[];
    if (existing) {
      lines = current.lines.map((l) =>
        l.productId === line.productId ? { ...l, qty: l.qty + qty } : l,
      );
    } else {
      lines = [...current.lines, { ...line, qty }];
    }
    writeCart({ storeId: line.storeId, lines });
  }, []);

  const setQty = useCallback((productId: string, qty: number) => {
    const current = readCart();
    let lines = current.lines;
    if (qty <= 0) {
      lines = lines.filter((l) => l.productId !== productId);
    } else {
      lines = lines.map((l) => (l.productId === productId ? { ...l, qty } : l));
    }
    writeCart({
      storeId: lines.length ? current.storeId : null,
      lines,
    });
  }, []);

  const remove = useCallback((productId: string) => setQty(productId, 0), [setQty]);

  const subtotalCents = cart.lines.reduce(
    (acc, l) => acc + l.unitPriceCents * l.qty,
    0,
  );
  const weightLbs = cart.lines.reduce((acc, l) => acc + l.sizeLbs * l.qty, 0);
  const itemCount = cart.lines.reduce((acc, l) => acc + l.qty, 0);

  return {
    cart,
    hydrated,
    add,
    setQty,
    remove,
    clear: clearCart,
    subtotalCents,
    weightLbs,
    itemCount,
  };
}
