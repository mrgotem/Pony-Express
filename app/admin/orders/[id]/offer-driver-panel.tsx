"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCents, relativeTime, truckSizeLabel } from "@/lib/utils";
import { Send, CheckCircle2, XCircle } from "lucide-react";

type Driver = {
  id: string;
  name: string;
  phone: string;
  truck_type: string;
  capacity_lbs: number;
  active: boolean;
  last_offered_at: string | null;
};

type Assignment = {
  id: string;
  status: string;
  payout_cents: number;
  offered_at: string;
  accepted_at: string | null;
  delivered_at: string | null;
  pod_photo_url: string | null;
  driver: { id: string; name: string; phone: string; truck_type: string };
};

const TRUCK_RANK: Record<string, number> = {
  pickup: 1,
  flatbed: 2,
  gooseneck: 3,
  dump: 4,
};

export function OfferDriverPanel({
  orderId,
  weightLbs,
  truckSize,
  distanceMiles,
  assignments,
  drivers,
}: {
  orderId: string;
  weightLbs: number;
  truckSize: string;
  distanceMiles: number;
  assignments: Assignment[];
  drivers: Driver[];
}) {
  const router = useRouter();
  const [busyDriverId, setBusyDriverId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const required = TRUCK_RANK[truckSize] ?? 1;
  const eligible = drivers
    .filter((d) => d.active)
    .filter((d) => (TRUCK_RANK[d.truck_type] ?? 1) >= required)
    .filter((d) => d.capacity_lbs >= weightLbs)
    .sort((a, b) => {
      const ax = a.last_offered_at ? +new Date(a.last_offered_at) : 0;
      const bx = b.last_offered_at ? +new Date(b.last_offered_at) : 0;
      return ax - bx;
    });

  const activeAssignment = assignments.find(
    (a) => a.status !== "declined" && a.status !== "expired",
  );

  async function offer(driverId: string) {
    setBusyDriverId(driverId);
    setError(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/offer`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ driverId }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not send offer");
      startTransition(() => router.refresh());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send offer");
    } finally {
      setBusyDriverId(null);
    }
  }

  return (
    <Card>
      <CardContent className="p-5 space-y-4">
        <div>
          <h2 className="font-serif text-lg">Driver</h2>
          <p className="text-xs text-muted-foreground">
            Need a {truckSizeLabel(truckSize)} · {distanceMiles.toFixed(1)} mi
          </p>
        </div>

        {assignments.length > 0 && (
          <div className="space-y-2">
            {assignments
              .sort((a, b) => +new Date(b.offered_at) - +new Date(a.offered_at))
              .map((a) => (
                <div
                  key={a.id}
                  className="rounded-md border p-3 text-sm flex items-start gap-2"
                >
                  {a.status === "accepted" || a.status === "picked_up" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5" />
                  ) : a.status === "declined" || a.status === "expired" ? (
                    <XCircle className="h-4 w-4 text-destructive mt-0.5" />
                  ) : (
                    <Send className="h-4 w-4 text-amber-600 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p>
                      <strong>{a.driver.name}</strong>{" "}
                      <span className="text-muted-foreground">
                        ({a.driver.phone})
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {a.status} · offered {relativeTime(a.offered_at)} ·{" "}
                      {formatCents(a.payout_cents)} payout
                    </p>
                    {a.pod_photo_url && (
                      <a
                        href={a.pod_photo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary"
                      >
                        View POD photo
                      </a>
                    )}
                  </div>
                </div>
              ))}
          </div>
        )}

        {!activeAssignment && (
          <>
            <p className="text-sm font-medium">
              {eligible.length} eligible drivers
            </p>
            <ul className="space-y-2">
              {eligible.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-2 text-sm">
                  <span>
                    <strong>{d.name}</strong>{" "}
                    <Badge variant="outline" className="ml-1">
                      {d.truck_type}
                    </Badge>
                    <span className="block text-xs text-muted-foreground">
                      Last offered{" "}
                      {d.last_offered_at ? relativeTime(d.last_offered_at) : "never"}
                    </span>
                  </span>
                  <Button
                    size="sm"
                    onClick={() => offer(d.id)}
                    disabled={!!busyDriverId || pending}
                  >
                    {busyDriverId === d.id ? "Texting…" : "Offer"}
                  </Button>
                </li>
              ))}
              {eligible.length === 0 && (
                <li className="text-sm text-muted-foreground">
                  No drivers with capacity for this load. Add one in{" "}
                  <a href="/admin/drivers" className="text-primary">
                    Drivers
                  </a>
                  .
                </li>
              )}
            </ul>
          </>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}
      </CardContent>
    </Card>
  );
}
