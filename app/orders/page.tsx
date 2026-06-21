import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { serverClient, serviceClient } from "@/lib/db/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  formatCents,
  formatWeight,
  truckSizeLabel,
  windowLabel,
} from "@/lib/utils";
import { Truck, MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const supabase = await serverClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/orders");
  }

  const svc = serviceClient();
  const { data: customer } = await svc
    .from("customers")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!customer) {
    return (
      <>
        <SiteHeader />
        <main className="container py-10 max-w-2xl">
          <h1 className="text-3xl font-serif font-bold">Your orders</h1>
          <Card className="mt-6">
            <CardContent className="py-10 text-center">
              <p>You haven't placed an order yet.</p>
              <Link
                href="/stores"
                className="mt-3 inline-flex text-primary font-medium"
              >
                Browse feed stores →
              </Link>
            </CardContent>
          </Card>
        </main>
        <SiteFooter />
      </>
    );
  }

  const { data: orders } = await svc
    .from("orders")
    .select(
      "id, status, delivery_address, weight_lbs, truck_size, window_start, window_end, total_cents, store:stores(name), created_at",
    )
    .eq("customer_id", customer.id)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <>
      <SiteHeader />
      <main className="container py-10 max-w-2xl">
        <h1 className="text-3xl font-serif font-bold">Your orders</h1>
        <p className="text-muted-foreground text-sm">
          {orders?.length ?? 0} total
        </p>

        <div className="mt-6 space-y-3">
          {orders?.map((o) => {
            const store = o.store as unknown as { name: string };
            return (
              <Link key={o.id} href={`/orders/${o.id}`} className="block">
                <Card className="hover:shadow-md transition">
                  <CardContent className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{store?.name}</p>
                      <Badge variant="outline">{o.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span className="truncate">{o.delivery_address}</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {windowLabel(o.window_start, o.window_end)}
                    </p>
                    <div className="flex justify-between items-center">
                      <Badge variant="secondary" className="gap-1">
                        <Truck className="h-3 w-3" />
                        {truckSizeLabel(o.truck_size)} ·{" "}
                        {formatWeight(o.weight_lbs)}
                      </Badge>
                      <span className="font-semibold">
                        {formatCents(o.total_cents)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
          {(!orders || orders.length === 0) && (
            <Card>
              <CardContent className="py-10 text-center text-muted-foreground">
                No orders yet.
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
