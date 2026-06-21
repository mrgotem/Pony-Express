import { notFound } from "next/navigation";
import { serviceClient } from "@/lib/db/client";
import { DriverJobActions } from "./actions";
import { Badge } from "@/components/ui/badge";
import {
  formatCents,
  formatWeight,
  formatDistance,
  truckSizeLabel,
  windowLabel,
} from "@/lib/utils";
import { Truck, MapPin, Forklift, Phone, ClipboardList, Wheat } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Pony Express job",
  robots: { index: false, follow: false },
};

export default async function DriverJobPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const svc = serviceClient();

  const { data: assignment } = await svc
    .from("assignments")
    .select(
      `id, status, payout_cents, offered_at, accepted_at, picked_up_at, delivered_at, pod_photo_url,
       driver:drivers(id, name, phone),
       order:orders(*, store:stores(id, name, address, phone), customer:customers(ranch_name, phone), items:order_items(*))`,
    )
    .eq("offer_token", token)
    .maybeSingle();

  if (!assignment) notFound();

  const driver = assignment.driver as unknown as {
    id: string;
    name: string;
    phone: string;
  };
  const order = assignment.order as unknown as {
    id: string;
    delivery_address: string;
    delivery_lat: number | null;
    delivery_lng: number | null;
    distance_miles: number | null;
    weight_lbs: number;
    truck_size: string;
    window_start: string;
    window_end: string;
    has_forklift_on_site: boolean;
    special_instructions: string | null;
    store: { id: string; name: string; address: string; phone: string };
    customer: { ranch_name: string | null; phone: string };
    items: Array<{
      id: string;
      name_snapshot: string;
      qty: number;
      size_lbs_snapshot: number;
      unit_price_cents: number;
    }>;
  };

  return (
    <main className="max-w-md mx-auto p-4 pb-32 bg-background min-h-screen">
      <header className="flex items-center gap-2 py-3">
        <span className="grid h-8 w-8 place-items-center rounded-md bg-primary text-primary-foreground">
          <Truck className="h-4 w-4" />
        </span>
        <span className="font-semibold">Pony Express</span>
        <span className="ml-auto">
          <Status status={assignment.status} />
        </span>
      </header>

      <h1 className="mt-2 font-serif text-2xl">
        Hey {driver.name.split(" ")[0]}, here's the job
      </h1>

      <section className="mt-4 rounded-lg border bg-card p-4 space-y-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Pickup</p>
        <p className="font-semibold">{order.store.name}</p>
        <p className="text-sm text-muted-foreground flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          <a
            className="text-primary"
            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(order.store.address)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {order.store.address}
          </a>
        </p>
        <p className="text-sm text-muted-foreground flex items-center gap-2">
          <Phone className="h-4 w-4" />
          <a href={`tel:${order.store.phone}`} className="text-primary">
            {order.store.phone}
          </a>
        </p>
      </section>

      <section className="mt-3 rounded-lg border bg-card p-4 space-y-2">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Drop-off</p>
        <p className="font-semibold">{order.customer.ranch_name || "Customer"}</p>
        <p className="text-sm text-muted-foreground flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          <a
            className="text-primary"
            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(order.delivery_address)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {order.delivery_address}
          </a>
        </p>
        <p className="text-sm text-muted-foreground flex items-center gap-2">
          <Phone className="h-4 w-4" />
          <a href={`tel:${order.customer.phone}`} className="text-primary">
            {order.customer.phone}
          </a>
        </p>
        {order.has_forklift_on_site && (
          <Badge variant="success" className="gap-1">
            <Forklift className="h-3 w-3" />
            Forklift on site
          </Badge>
        )}
        {order.special_instructions && (
          <div className="text-sm rounded bg-secondary p-2 mt-2">
            <p className="text-xs uppercase tracking-wide font-semibold">
              Notes
            </p>
            <p>{order.special_instructions}</p>
          </div>
        )}
      </section>

      <section className="mt-3 rounded-lg border bg-card p-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
          Load
        </p>
        <div className="flex flex-wrap gap-2 mb-3">
          <Badge variant="accent">
            <Truck className="h-3 w-3 mr-1" />
            {truckSizeLabel(order.truck_size)}
          </Badge>
          <Badge variant="outline">{formatWeight(order.weight_lbs)}</Badge>
          {order.distance_miles != null && (
            <Badge variant="outline">{formatDistance(order.distance_miles)}</Badge>
          )}
          <Badge variant="outline">
            Window: {windowLabel(order.window_start, order.window_end)}
          </Badge>
        </div>
        <ul className="divide-y text-sm">
          {order.items.map((it) => (
            <li key={it.id} className="py-2 flex items-center gap-3">
              <Wheat className="h-4 w-4 text-muted-foreground" />
              <span className="flex-1">
                <strong>{it.qty}</strong> × {it.name_snapshot}{" "}
                <span className="text-muted-foreground">
                  ({it.size_lbs_snapshot} lb)
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-3 rounded-lg border bg-primary/10 p-4 text-center">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          Your payout
        </p>
        <p className="text-3xl font-serif font-bold">
          {formatCents(assignment.payout_cents)}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Paid weekly via Zelle on completion.
        </p>
      </section>

      <DriverJobActions
        token={token}
        status={assignment.status}
        orderStatus={(order as { status?: string }).status ?? "placed"}
        podUrl={assignment.pod_photo_url}
      />

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Reply STOP to any Pony Express text to stop receiving jobs.
      </p>
    </main>
  );
}

function Status({ status }: { status: string }) {
  const map: Record<string, "warning" | "default" | "accent" | "success" | "destructive" | "secondary"> = {
    offered: "warning",
    accepted: "default",
    picked_up: "accent",
    delivered: "success",
    declined: "destructive",
    expired: "destructive",
  };
  return <Badge variant={map[status] ?? "secondary"}>{status}</Badge>;
}
