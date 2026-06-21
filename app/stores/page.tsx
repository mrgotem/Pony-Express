import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { serverClient } from "@/lib/db/client";
import { env } from "@/lib/env";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Store as StoreIcon, Phone } from "lucide-react";

export const metadata = { title: "Feed stores · Pony Express" };

export default async function StoresPage({
  searchParams,
}: {
  searchParams: Promise<{ zip?: string }>;
}) {
  const sp = await searchParams;
  const supabase = await serverClient();
  const { data: stores } = await supabase
    .from("stores")
    .select("id, name, address, phone, hours_json")
    .eq("active", true)
    .order("name");

  return (
    <>
      <SiteHeader />
      <main className="container py-10">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">
              {env.app.county}
            </p>
            <h1 className="mt-2 text-3xl font-serif font-bold">Feed stores</h1>
            {sp.zip && (
              <p className="mt-1 text-muted-foreground text-sm">
                Delivering to ZIP {sp.zip}.
              </p>
            )}
          </div>
          <Badge variant="accent">Same-day available</Badge>
        </div>

        {(!stores || stores.length === 0) && (
          <div className="mt-10 rounded-lg border bg-card p-8 text-center">
            <StoreIcon className="mx-auto h-10 w-10 text-muted-foreground" />
            <p className="mt-3 font-semibold">No stores onboarded yet.</p>
            <p className="text-sm text-muted-foreground mt-1">
              Run the seed script, or onboard a store from the admin dashboard.
            </p>
          </div>
        )}

        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stores?.map((s) => (
            <Link key={s.id} href={`/stores/${s.id}`} className="group">
              <Card className="h-full transition-shadow group-hover:shadow-md">
                <CardHeader>
                  <CardTitle className="font-serif">{s.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{s.address}</p>
                </CardHeader>
                <CardContent className="text-sm space-y-1">
                  <p className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    {s.phone}
                  </p>
                  {s.hours_json && typeof s.hours_json === "object" && (
                    <p className="text-xs text-muted-foreground">
                      {(s.hours_json as Record<string, string>).mon ??
                        "Hours vary"}
                    </p>
                  )}
                  <p className="mt-3 text-primary font-medium">
                    Browse catalog →
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
