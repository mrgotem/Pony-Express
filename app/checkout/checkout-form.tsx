"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  formatCents,
  formatDistance,
  formatWeight,
  truckSizeForWeight,
  truckSizeLabel,
} from "@/lib/utils";
import { Truck, MapPin, Forklift } from "lucide-react";

type Quote = {
  store: { id: string; name: string };
  drop: { address: string; lat: number; lng: number };
  subtotalCents: number;
  weightLbs: number;
  distanceMiles: number;
  deliveryFeeCents: number;
  totalCents: number;
};

function nextWindows(): { label: string; start: Date; end: Date }[] {
  const out: { label: string; start: Date; end: Date }[] = [];
  const now = new Date();
  const today = new Date(now);
  today.setMinutes(0, 0, 0);

  const todayPMStart = new Date(today);
  todayPMStart.setHours(14, 0, 0, 0);
  const todayPMEnd = new Date(today);
  todayPMEnd.setHours(17, 0, 0, 0);
  if (now < todayPMStart) {
    out.push({ label: "Today, 2–5 pm", start: todayPMStart, end: todayPMEnd });
  }

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomAMStart = new Date(tomorrow);
  tomAMStart.setHours(8, 0, 0, 0);
  const tomAMEnd = new Date(tomorrow);
  tomAMEnd.setHours(11, 0, 0, 0);
  out.push({
    label: "Tomorrow, 8–11 am",
    start: tomAMStart,
    end: tomAMEnd,
  });

  const tomPMStart = new Date(tomorrow);
  tomPMStart.setHours(14, 0, 0, 0);
  const tomPMEnd = new Date(tomorrow);
  tomPMEnd.setHours(17, 0, 0, 0);
  out.push({ label: "Tomorrow, 2–5 pm", start: tomPMStart, end: tomPMEnd });

  const dayAfter = new Date(today);
  dayAfter.setDate(dayAfter.getDate() + 2);
  const daAMStart = new Date(dayAfter);
  daAMStart.setHours(8, 0, 0, 0);
  const daAMEnd = new Date(dayAfter);
  daAMEnd.setHours(11, 0, 0, 0);
  out.push({
    label: `${daAMStart.toLocaleDateString("en-US", {
      weekday: "long",
    })}, 8–11 am`,
    start: daAMStart,
    end: daAMEnd,
  });

  return out;
}

export function CheckoutForm() {
  const router = useRouter();
  const { cart, hydrated, subtotalCents, weightLbs } = useCart();
  const windows = useMemo(() => nextWindows(), []);

  const [address, setAddress] = useState("");
  const [windowIdx, setWindowIdx] = useState(0);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [ranchName, setRanchName] = useState("");
  const [hasForklift, setHasForklift] = useState(false);
  const [specialInstructions, setSpecialInstructions] = useState("");

  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!address.trim() || cart.lines.length === 0 || !cart.storeId) {
      setQuote(null);
      return;
    }
    const handle = setTimeout(async () => {
      setQuoting(true);
      setError(null);
      try {
        const res = await fetch("/api/quote", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            storeId: cart.storeId,
            address,
            lines: cart.lines.map((l) => ({
              productId: l.productId,
              qty: l.qty,
            })),
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Quote failed");
        setQuote(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Quote failed");
        setQuote(null);
      } finally {
        setQuoting(false);
      }
    }, 600);
    return () => clearTimeout(handle);
  }, [address, cart.lines, cart.storeId]);

  if (!hydrated) return <p className="mt-6">Loading…</p>;

  if (cart.lines.length === 0 || !cart.storeId) {
    return (
      <Card className="mt-6">
        <CardContent className="py-10 text-center">
          <p>Your cart is empty.</p>
        </CardContent>
      </Card>
    );
  }

  const truck = truckSizeForWeight(weightLbs);
  const deliveryFeeCents = quote?.deliveryFeeCents ?? null;
  const totalCents =
    deliveryFeeCents != null ? subtotalCents + deliveryFeeCents : subtotalCents;

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const w = windows[windowIdx];
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          storeId: cart.storeId,
          contact: { phone, email, ranchName },
          delivery: {
            address,
            windowStart: w.start.toISOString(),
            windowEnd: w.end.toISOString(),
            hasForkliftOnSite: hasForklift,
            specialInstructions,
          },
          lines: cart.lines.map((l) => ({
            productId: l.productId,
            qty: l.qty,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Order failed");
      if (json.checkoutUrl) {
        window.location.href = json.checkoutUrl;
      } else {
        router.push(`/orders/${json.orderId}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place order");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={placeOrder} className="mt-6 grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-5">
        <Card>
          <CardContent className="p-5 space-y-4">
            <div>
              <Label htmlFor="addr" className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                Delivery address
              </Label>
              <Input
                id="addr"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="1422 CR 405, Decatur, TX 76234"
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Include the county road or ranch entrance if it's not on Google
                Maps — the driver will appreciate it.
              </p>
            </div>

            <div>
              <Label>Delivery window</Label>
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {windows.map((w, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setWindowIdx(i)}
                    className={`rounded-md border p-3 text-left text-sm transition ${
                      windowIdx === i
                        ? "border-primary bg-primary/5 ring-2 ring-primary"
                        : "hover:bg-secondary"
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-md border bg-secondary/30 p-3">
              <input
                type="checkbox"
                id="fk"
                checked={hasForklift}
                onChange={(e) => setHasForklift(e.target.checked)}
                className="mt-1"
              />
              <Label htmlFor="fk" className="cursor-pointer">
                <span className="flex items-center gap-2 font-medium">
                  <Forklift className="h-4 w-4 text-primary" />
                  I have a forklift or tractor to unload
                </span>
                <span className="block mt-1 text-xs text-muted-foreground font-normal">
                  Helps us match the right truck and saves you a few bucks on
                  the delivery fee.
                </span>
              </Label>
            </div>

            <div>
              <Label htmlFor="notes">Special instructions (optional)</Label>
              <Textarea
                id="notes"
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Gate code 1234. Drop in the barn, not the feed shed."
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-4">
            <h2 className="font-serif text-xl">Contact</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">Mobile number</Label>
                <Input
                  id="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(940) 555-0123"
                />
              </div>
              <div>
                <Label htmlFor="email">Email (optional)</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@ranch.com"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="ranch">Ranch / operation name (optional)</Label>
              <Input
                id="ranch"
                value={ranchName}
                onChange={(e) => setRanchName(e.target.value)}
                placeholder="Lazy J Cattle Co."
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <Card>
          <CardContent className="p-5 space-y-3">
            <h2 className="font-serif text-xl">Summary</h2>
            <div className="space-y-1.5 text-sm">
              <Row label={`Subtotal (${cart.lines.length} items)`} value={formatCents(subtotalCents)} />
              <Row label="Load" value={formatWeight(weightLbs)} />
              <Row
                label="Truck"
                value={
                  <Badge variant="accent" className="inline-flex items-center gap-1">
                    <Truck className="h-3 w-3" />
                    {truckSizeLabel(truck)}
                  </Badge>
                }
              />
              {quote && (
                <Row
                  label={`Distance`}
                  value={formatDistance(quote.distanceMiles)}
                />
              )}
              <Row
                label="Delivery fee"
                value={
                  quoting
                    ? "calculating…"
                    : deliveryFeeCents != null
                      ? formatCents(deliveryFeeCents)
                      : "—"
                }
              />
              <div className="h-px bg-border my-2" />
              <Row
                label={<span className="font-semibold">Total</span>}
                value={
                  <span className="font-semibold text-lg">
                    {formatCents(totalCents)}
                  </span>
                }
              />
            </div>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={submitting || !address || !phone || quoting}
            >
              {submitting ? "Sending you to Stripe…" : "Place order & pay"}
            </Button>
            <p className="text-xs text-muted-foreground">
              You'll be charged when you confirm payment. We don't ship until
              payment clears.
            </p>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}

function Row({
  label,
  value,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
}) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}
