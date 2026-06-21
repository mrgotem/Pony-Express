"use client";

import { useCart } from "@/lib/cart";
import type { Product } from "@/lib/db/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus, Wheat } from "lucide-react";
import { formatCents } from "@/lib/utils";

export function ProductGrid({
  storeId,
  products,
}: {
  storeId: string;
  products: Product[];
}) {
  const { cart, add, setQty } = useCart();

  const qtyOf = (productId: string) =>
    cart.lines.find((l) => l.productId === productId)?.qty ?? 0;

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {products.map((p) => {
        const qty = qtyOf(p.id);
        return (
          <Card key={p.id} className="overflow-hidden flex flex-col">
            <div className="aspect-[4/3] bg-secondary/40 grid place-items-center relative">
              {p.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.image_url}
                  alt={p.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Wheat className="h-12 w-12 text-muted-foreground" />
              )}
              <Badge className="absolute top-2 right-2" variant="secondary">
                {p.size_lbs} lb
              </Badge>
            </div>
            <CardContent className="p-4 flex flex-col flex-1">
              {p.brand && (
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  {p.brand}
                </p>
              )}
              <p className="font-medium leading-tight">{p.name}</p>
              <p className="mt-1 font-semibold text-lg">
                {formatCents(p.price_cents)}
              </p>
              <div className="mt-auto pt-3">
                {qty === 0 ? (
                  <Button
                    className="w-full"
                    size="sm"
                    onClick={() =>
                      add({
                        productId: p.id,
                        storeId,
                        name: p.name,
                        brand: p.brand,
                        sizeLbs: p.size_lbs,
                        unitPriceCents: p.price_cents,
                        imageUrl: p.image_url,
                      })
                    }
                  >
                    Add to cart
                  </Button>
                ) : (
                  <div className="flex items-center justify-between">
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => setQty(p.id, qty - 1)}
                      aria-label="decrease"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="font-semibold tabular-nums">{qty}</span>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => setQty(p.id, qty + 1)}
                      aria-label="increase"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
