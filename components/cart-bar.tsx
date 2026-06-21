"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import { formatCents, formatWeight, truckSizeForWeight, truckSizeLabel } from "@/lib/utils";
import { ShoppingCart, Truck } from "lucide-react";

export function CartBar() {
  const { itemCount, subtotalCents, weightLbs, hydrated } = useCart();

  if (!hydrated || itemCount === 0) return null;

  const truck = truckSizeForWeight(weightLbs);

  return (
    <div className="fixed bottom-4 inset-x-0 z-40 flex justify-center px-4 pointer-events-none">
      <Link
        href="/cart"
        className="pointer-events-auto group flex items-center gap-4 rounded-full bg-primary text-primary-foreground shadow-2xl px-5 py-3 hover:bg-primary/90 transition w-full max-w-md"
      >
        <span className="grid h-9 w-9 place-items-center rounded-full bg-primary-foreground/10">
          <ShoppingCart className="h-5 w-5" />
        </span>
        <span className="flex-1">
          <span className="block text-sm font-semibold">
            {itemCount} {itemCount === 1 ? "item" : "items"} · {formatCents(subtotalCents)}
          </span>
          <span className="block text-xs opacity-80 flex items-center gap-1">
            <Truck className="h-3 w-3" />
            {formatWeight(weightLbs)} · {truckSizeLabel(truck)}
          </span>
        </span>
        <span className="font-semibold">Review →</span>
      </Link>
    </div>
  );
}
