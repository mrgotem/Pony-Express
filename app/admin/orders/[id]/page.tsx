import { notFound } from "next/navigation";
import { serviceClient } from "@/lib/db/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  formatCents,
  formatDistance,
  formatWeight,
  truckSizeLabel,
  windowLabel,
  relativeTime,
} from "@/lib/utils";
import { OfferDriverPanel } from "./offer-driver-panel";
import { CancelOrderButton } from "./cancel-button";
import { Truck, MapPin, Forklift, Phone, ClipboardList } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const svc = serviceClient();
  const { data: order } = await svc
    .from("orders")
    .select(
      `*,
       store:stores(id, name, address, phone),
       customer:customers(id, ranch_name, phone, email),
       items:order_items(*),
       assignments:assignments(*, driver:drivers(id, name, phone, truck_type)),
       events:delivery_events(*)`,
    )
    .eq("id", id)
    .maybeSingle();

  if (!order) notFound();

  const { data: drivers } = await svc
    .from("drivers")
    .select("id, name, phone, truck_type, capacity_lbs, active, last_offered_at")
    .eq("active", true)
    .order("last_offered_at", { ascending: true, nullsFirst: true });

  const store = order.store as unknown as {
    id: string;
    name: string;
    address: string;
    phone: string;
  };
  const customer = order.customer as unknown as {
    id: string;
    ranch_name: string | null;
    phone: string;
    email: string | null;
  };
  const items = order.items as unknown as Array<{
    id: string;
    name_snapshot: string;
    qty: number;
    size_lbs_snapshot: number;
    unit_price_cents: number;
  }>;
  const assignments = order.assignments as unknown as Array<{
    id: string;
    status: string;
    payout_cents: number;
    offered_at: string;
    accepted_at: string | null;
    delivered_at: string | null;
    pod_photo_url: string | null;
    driver: { id: string; name: string; phone: string; truck_type: string };
  }>;
  const events = order.events as unknown as Array<{
    id: string;
    event_type: string;
    notes: string | null;
    created_at: string;
  }>;

  return (
    <main className="container py-8 grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div>
          <p className="text-xs text-muted-foreground">Order</p>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-serif font-bold">
              {customer.ranch_name || customer.phone}
            </h1>
            <StatusBadge status={order.status} />
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Placed {relativeTime(order.created_at)} · #{order.id.slice(0, 8)}
          </p>
        </div>

        <Card>
          <CardContent className="p-5 grid sm:grid-cols-2 gap-4 text-sm">
            <Field icon={<MapPin className="h-4 w-4" />} label="Drop">
              {order.delivery_address}
            </Field>
            <Field icon={<ClipboardList className="h-4 w-4" />} label="Pickup">
              {store.name} · {store.address}
            </Field>
            <Field icon={<Truck className="h-4 w-4" />} label="Truck">
              {truckSizeLabel(order.truck_size)} · {formatWeight(order.weight_lbs)}{" "}
              · {formatDistance(order.distance_miles ?? 0)}
            </Field>
            <Field icon={<Forklift className="h-4 w-4" />} label="Forklift on site">
              {order.has_forklift_on_site ? "Yes" : "No"}
            </Field>
            <Field icon={<Phone className="h-4 w-4" />} label="Customer">
              {customer.phone}
              {customer.email ? ` · ${customer.email}` : ""}
            </Field>
            <Field icon={<Phone className="h-4 w-4" />} label="Window">
              {windowLabel(order.window_start, order.window_end)}
            </Field>
            {order.special_instructions && (
              <Field icon={<ClipboardList className="h-4 w-4" />} label="Instructions" full>
                {order.special_instructions}
              </Field>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <h2 className="font-serif text-lg mb-2">Items</h2>
            <ul className="divide-y">
              {items.map((it) => (
                <li key={it.id} className="py-2 flex justify-between text-sm">
                  <span>
                    {it.name_snapshot}{" "}
                    <span className="text-muted-foreground">
                      ({it.size_lbs_snapshot} lb)
                    </span>{" "}
                    × {it.qty}
                  </span>
                  <span>{formatCents(it.unit_price_cents * it.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="border-t mt-2 pt-2 text-sm space-y-1">
              <Row label="Subtotal" value={formatCents(order.subtotal_cents)} />
              <Row label="Delivery fee" value={formatCents(order.delivery_fee_cents)} />
              {order.tip_cents > 0 && (
                <Row label="Tip" value={formatCents(order.tip_cents)} />
              )}
              <Row
                label={<span className="font-semibold">Total</span>}
                value={<span className="font-semibold">{formatCents(order.total_cents)}</span>}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <h2 className="font-serif text-lg mb-3">Timeline</h2>
            <ul className="space-y-2 text-sm">
              {events
                .sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at))
                .map((e) => (
                  <li key={e.id} className="flex gap-3">
                    <span className="text-muted-foreground w-32 shrink-0">
                      {new Date(e.created_at).toLocaleString()}
                    </span>
                    <span>
                      <Badge variant="outline" className="mr-2">{e.event_type}</Badge>
                      {e.notes}
                    </span>
                  </li>
                ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <OfferDriverPanel
          orderId={order.id}
          weightLbs={order.weight_lbs}
          truckSize={order.truck_size}
          distanceMiles={order.distance_miles ?? 0}
          assignments={assignments}
          drivers={drivers ?? []}
        />
        <CancelOrderButton orderId={order.id} status={order.status} />
      </div>
    </main>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, "default" | "warning" | "success" | "destructive" | "accent" | "secondary"> = {
    placed: "warning",
    assigned: "default",
    picked_up: "accent",
    delivered: "success",
    cancelled: "destructive",
    refused: "destructive",
  };
  return <Badge variant={map[status] ?? "secondary"}>{status}</Badge>;
}

function Field({
  icon,
  label,
  children,
  full,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <p className="text-xs uppercase tracking-wide text-muted-foreground flex items-center gap-1">
        {icon}
        {label}
      </p>
      <p className="mt-0.5">{children}</p>
    </div>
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
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}
