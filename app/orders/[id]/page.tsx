import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { serviceClient } from "@/lib/db/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Circle, Truck, MapPin, Wheat } from "lucide-react";
import {
  formatCents,
  formatWeight,
  formatDistance,
  windowLabel,
  truckSizeLabel,
} from "@/lib/utils";
import { TipPanel } from "./tip-panel";

export const dynamic = "force-dynamic";

export default async function OrderTrackingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paid?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const svc = serviceClient();

  const { data: order } = await svc
    .from("orders")
    .select(
      `*,
       store:stores(name, address),
       customer:customers(ranch_name, phone, email),
       items:order_items(*),
       events:delivery_events(*),
       assignments:assignments(status, driver:drivers(name, phone), pod_photo_url, delivered_at)`,
    )
    .eq("id", id)
    .maybeSingle();

  if (!order) notFound();

  const store = order.store as unknown as { name: string; address: string };
  const customer = order.customer as unknown as { ranch_name: string | null };
  const items = order.items as unknown as Array<{
    id: string;
    name_snapshot: string;
    qty: number;
    size_lbs_snapshot: number;
    unit_price_cents: number;
  }>;
  const assignment = (order.assignments as unknown as Array<{
    status: string;
    driver: { name: string; phone: string } | null;
    pod_photo_url: string | null;
    delivered_at: string | null;
  }>).find((a) => a.status !== "declined" && a.status !== "expired");

  const steps = [
    { key: "placed", label: "Order received" },
    { key: "assigned", label: "Driver assigned" },
    { key: "picked_up", label: "Picked up" },
    { key: "delivered", label: "Delivered" },
  ];
  const orderIdx = steps.findIndex((s) => s.key === order.status);

  return (
    <>
      <SiteHeader />
      <main className="container py-8 max-w-3xl">
        {sp.paid === "1" && (
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 mb-4">
            <p className="font-semibold text-emerald-800">
              Payment confirmed. We're on it.
            </p>
            <p className="text-sm text-emerald-700/90">
              Check your texts — we'll send updates as we go.
            </p>
          </div>
        )}

        <p className="text-xs text-muted-foreground">Order #{order.id.slice(0, 8)}</p>
        <h1 className="text-3xl font-serif font-bold">
          {customer.ranch_name ? `${customer.ranch_name}'s feed` : "Your order"}
        </h1>
        <p className="mt-1 text-muted-foreground">
          From <strong>{store.name}</strong> to {order.delivery_address}
        </p>

        {/* Status tracker */}
        <Card className="mt-6">
          <CardContent className="p-5">
            <ol className="grid grid-cols-4 gap-2 text-center text-xs">
              {steps.map((s, i) => {
                const done = i <= orderIdx;
                return (
                  <li key={s.key} className="flex flex-col items-center gap-1">
                    {done ? (
                      <CheckCircle2 className="h-7 w-7 text-emerald-600" />
                    ) : (
                      <Circle className="h-7 w-7 text-muted-foreground" />
                    )}
                    <span className={done ? "font-semibold" : "text-muted-foreground"}>
                      {s.label}
                    </span>
                  </li>
                );
              })}
            </ol>

            {assignment?.driver && (
              <p className="mt-4 text-sm text-center">
                Driver:{" "}
                <strong>{assignment.driver.name}</strong>{" "}
                ·{" "}
                <a href={`tel:${assignment.driver.phone}`} className="text-primary">
                  {assignment.driver.phone}
                </a>
              </p>
            )}

            {assignment?.pod_photo_url && (
              <div className="mt-4">
                <p className="text-sm font-semibold mb-2">Delivery proof</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={assignment.pod_photo_url}
                  alt="Delivery proof"
                  className="rounded-md border w-full"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tip */}
        {order.status === "delivered" && (
          <TipPanel
            orderId={order.id}
            subtotalCents={order.subtotal_cents}
            tipCents={order.tip_cents}
          />
        )}

        {/* Details */}
        <Card className="mt-4">
          <CardContent className="p-5 space-y-3">
            <div className="flex gap-3 items-start">
              <Truck className="h-5 w-5 text-primary mt-0.5" />
              <div className="text-sm">
                <p>
                  <Badge variant="accent">
                    {truckSizeLabel(order.truck_size)}
                  </Badge>{" "}
                  <span className="text-muted-foreground">
                    {formatWeight(order.weight_lbs)} ·{" "}
                    {order.distance_miles != null
                      ? formatDistance(order.distance_miles)
                      : ""}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <MapPin className="h-5 w-5 text-primary mt-0.5" />
              <p className="text-sm">{order.delivery_address}</p>
            </div>
            <p className="text-sm text-muted-foreground">
              Window: {windowLabel(order.window_start, order.window_end)}
            </p>
            <div className="border-t pt-3">
              <ul className="divide-y">
                {items.map((it) => (
                  <li key={it.id} className="py-2 flex justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <Wheat className="h-4 w-4 text-muted-foreground" />
                      {it.qty} × {it.name_snapshot}{" "}
                      <span className="text-muted-foreground">
                        ({it.size_lbs_snapshot} lb)
                      </span>
                    </span>
                    <span>{formatCents(it.unit_price_cents * it.qty)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 space-y-1 text-sm">
                <Row
                  label="Subtotal"
                  value={formatCents(order.subtotal_cents)}
                />
                <Row
                  label="Delivery fee"
                  value={formatCents(order.delivery_fee_cents)}
                />
                {order.tip_cents > 0 && (
                  <Row label="Tip" value={formatCents(order.tip_cents)} />
                )}
                <Row
                  label={<span className="font-semibold">Total</span>}
                  value={
                    <span className="font-semibold">
                      {formatCents(order.total_cents + order.tip_cents)}
                    </span>
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </>
  );
}

function Row({ label, value }: { label: React.ReactNode; value: React.ReactNode }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}
