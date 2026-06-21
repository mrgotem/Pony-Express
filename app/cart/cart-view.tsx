"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  formatCents,
  formatWeight,
  truckSizeForWeight,
  truckSizeLabel,
} from "@/lib/utils";
import { Plus, Minus, X, Truck, Wheat } from "lucide-react";

export function CartView() {
  const { cart, hydrated, setQty, remove, subtotalCents, weightLbs } = useCart();

  if (!hydrated) {
    return <p className="mt-6 text-muted-foreground">Loading…</p>;
  }

  if (cart.lines.length === 0) {
    return (
      <Card className="mt-6">
        <CardContent className="py-10 text-center">
          <p className="font-semibold">Your cart is empty.</p>
          <p className="text-sm text-muted-foreground mt-1">
            Browse a feed store to start an order.
          </p>
          <Link
            href="/stores"
            className="mt-4 inline-flex items-center text-primary font-medium"
          >
            Pick a feed store →
          </Link>
        </CardContent>
      </Card>
    );
  }

  const truck = truckSizeForWeight(weightLbs);

  return (
    <div className="mt-6 grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-3">
        {cart.lines.map((l) => (
          <Card key={l.productId}>
            <CardContent className="p-4 flex gap-4">
              <div className="h-20 w-20 shrink-0 rounded bg-secondary/40 grid place-items-center overflow-hidden">
                {l.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={l.imageUrl}
                    alt={l.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Wheat className="h-8 w-8 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                {l.brand && (
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    {l.brand}
                  </p>
                )}
                <p className="font-medium leading-tight truncate">{l.name}</p>
                <p className="text-sm text-muted-foreground">
                  {l.sizeLbs} lb · {formatCents(l.unitPriceCents)} each
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => setQty(l.productId, l.qty - 1)}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="font-semibold tabular-nums w-8 text-center">
                    {l.qty}
                  </span>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => setQty(l.productId, l.qty + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => remove(l.productId)}
                    aria-label="remove"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="font-semibold">
                  {formatCents(l.unitPriceCents * l.qty)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatWeight(l.sizeLbs * l.qty)}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div>
        <Card>
          <CardContent className="p-5 space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-semibold">{formatCents(subtotalCents)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Load weight</span>
              <span>{formatWeight(weightLbs)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Truck needed</span>
              <Badge variant="accent" className="inline-flex items-center gap-1">
                <Truck className="h-3 w-3" />
                {truckSizeLabel(truck)}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground border-t pt-3">
              Delivery fee depends on distance — we'll show it on checkout once
              you give us the drop address.
            </p>
            <Link href="/checkout" className="block">
              <Button size="lg" className="w-full mt-2">
                Continue to delivery
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
