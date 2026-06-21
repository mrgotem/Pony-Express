import Link from "next/link";
import { serviceClient } from "@/lib/db/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import {
  formatCents,
  formatWeight,
  formatDistance,
  relativeTime,
  truckSizeLabel,
  windowLabel,
} from "@/lib/utils";
import { Truck, MapPin, Forklift, Clock, AlertTriangle } from "lucide-react";
import type { OrderStatus } from "@/lib/db/types";

export const dynamic = "force-dynamic";

const STATUS_COLUMNS: { key: OrderStatus; label: string; variant: BadgeProps["variant"] }[] = [
  { key: "placed", label: "New (needs driver)", variant: "warning" },
  { key: "assigned", label: "Assigned", variant: "default" },
  { key: "picked_up", label: "On the road", variant: "accent" },
  { key: "delivered", label: "Delivered (today)", variant: "success" },
];

export default async function DispatchPage() {
  const svc = serviceClient();
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const { data: orders } = await svc
    .from("orders")
    .select(
      `id, status, delivery_address, distance_miles, weight_lbs, truck_size,
       window_start, window_end, total_cents, has_forklift_on_site, created_at,
       store:stores(name),
       customer:customers(ranch_name, phone),
       assignments:assignments(driver_id, status, driver:drivers(name, phone))`,
    )
    .or(`status.neq.delivered,created_at.gte.${startOfToday.toISOString()}`)
    .order("window_start")
    .limit(200);

  const byStatus = STATUS_COLUMNS.map((c) => ({
    ...c,
    orders: (orders ?? []).filter((o) => o.status === c.key),
  }));

  return (
    <main className="container py-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold">Dispatch</h1>
          <p className="text-muted-foreground text-sm">
            {orders?.length ?? 0} active orders in the system.
          </p>
        </div>
      </div>

      <div className="mt-6 grid lg:grid-cols-2 xl:grid-cols-4 gap-4">
        {byStatus.map((col) => (
          <section key={col.key}>
            <div className="flex items-center justify-between mb-2 px-1">
              <h2 className="font-semibold">{col.label}</h2>
              <Badge variant={col.variant}>{col.orders.length}</Badge>
            </div>
            <div className="space-y-3">
              {col.orders.length === 0 && (
                <Card>
                  <CardContent className="py-6 text-center text-sm text-muted-foreground">
                    Nothing here.
                  </CardContent>
                </Card>
              )}
              {col.orders.map((o) => {
                const assignment = (o.assignments ?? [])[0] as unknown as
                  | {
                      driver_id: string;
                      status: string;
                      driver: { name: string; phone: string } | null;
                    }
                  | undefined;
                const store = o.store as unknown as { name: string } | null;
                const customer = o.customer as unknown as
                  | { ranch_name: string | null; phone: string }
                  | null;
                return (
                  <Link key={o.id} href={`/admin/orders/${o.id}`} className="block">
                    <Card className="hover:shadow-md transition">
                      <CardContent className="p-4 space-y-2 text-sm">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold">
                              {customer?.ranch_name ||
                                customer?.phone ||
                                "Customer"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              from {store?.name}
                            </p>
                          </div>
                          <Badge variant="secondary">
                            {formatCents(o.total_cents)}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{o.delivery_address}</span>
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs">
                          <Badge variant="outline" className="gap-1">
                            <Truck className="h-3 w-3" />
                            {truckSizeLabel(o.truck_size)}
                          </Badge>
                          <Badge variant="outline">
                            {formatWeight(o.weight_lbs)}
                          </Badge>
                          {o.distance_miles != null && (
                            <Badge variant="outline">
                              {formatDistance(o.distance_miles)}
                            </Badge>
                          )}
                          {o.has_forklift_on_site && (
                            <Badge variant="outline" className="gap-1">
                              <Forklift className="h-3 w-3" />
                              Forklift
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          {windowLabel(o.window_start, o.window_end)}
                        </div>
                        {col.key === "placed" && !assignment && (
                          <div className="flex items-center gap-2 text-xs text-amber-700">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Needs driver — placed {relativeTime(o.created_at)}
                          </div>
                        )}
                        {assignment?.driver && (
                          <p className="text-xs">
                            Driver: <strong>{assignment.driver.name}</strong> ·{" "}
                            {assignment.status}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
