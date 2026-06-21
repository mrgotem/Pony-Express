"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCents } from "@/lib/utils";
import { Heart } from "lucide-react";

const PCTS = [0.1, 0.15, 0.2, 0.25];

export function TipPanel({
  orderId,
  subtotalCents,
  tipCents,
}: {
  orderId: string;
  subtotalCents: number;
  tipCents: number;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  if (tipCents > 0) {
    return (
      <Card className="mt-4">
        <CardContent className="p-5 text-center">
          <Heart className="mx-auto h-6 w-6 text-rose-500 fill-rose-500" />
          <p className="mt-2 font-semibold">
            You tipped {formatCents(tipCents)}. Thank you.
          </p>
        </CardContent>
      </Card>
    );
  }

  async function tip(cents: number) {
    setBusy(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/tip`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tipCents: cents }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");
      startTransition(() => router.refresh());
    } catch {
      // silent — non-critical
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className="mt-4 border-primary/30">
      <CardContent className="p-5">
        <p className="font-serif text-lg">Tip your driver?</p>
        <p className="text-sm text-muted-foreground">
          100% goes to the driver who hauled your feed.
        </p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {PCTS.map((pct, i) => {
            const cents = Math.round(subtotalCents * pct);
            return (
              <button
                key={i}
                onClick={() => setSelected(i)}
                className={`rounded-md border p-3 text-center transition ${
                  selected === i
                    ? "border-primary bg-primary/5 ring-2 ring-primary"
                    : "hover:bg-secondary"
                }`}
              >
                <div className="font-semibold">{Math.round(pct * 100)}%</div>
                <div className="text-xs text-muted-foreground">
                  {formatCents(cents)}
                </div>
              </button>
            );
          })}
        </div>
        <Button
          className="mt-3 w-full"
          disabled={selected === null || busy || pending}
          onClick={() =>
            selected !== null &&
            tip(Math.round(subtotalCents * PCTS[selected]))
          }
        >
          {busy ? "Sending…" : "Send tip"}
        </Button>
      </CardContent>
    </Card>
  );
}
