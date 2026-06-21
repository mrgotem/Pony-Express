import { serviceClient } from "@/lib/db/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AddStoreForm } from "./add-store-form";

export const dynamic = "force-dynamic";

export default async function AdminStoresPage() {
  const svc = serviceClient();
  const { data: stores } = await svc
    .from("stores")
    .select("*, products:products(count)")
    .order("name");

  return (
    <main className="container py-8 grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <h1 className="text-3xl font-serif font-bold">Stores</h1>
        <p className="text-muted-foreground text-sm">
          {stores?.length ?? 0} stores onboarded.
        </p>
        <div className="mt-6 grid sm:grid-cols-2 gap-3">
          {stores?.map((s) => {
            const count = (s.products as Array<{ count: number }>)?.[0]?.count ?? 0;
            return (
              <Card key={s.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{s.name}</p>
                    <Badge variant={s.active ? "success" : "secondary"}>
                      {s.active ? "Active" : "Off"}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{s.address}</p>
                  <p className="text-xs text-muted-foreground mt-1">{s.phone}</p>
                  <p className="text-xs mt-2">{count} SKUs in catalog</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
      <div>
        <Card>
          <CardContent className="p-5">
            <h2 className="font-serif text-lg mb-3">Onboard a feed store</h2>
            <AddStoreForm />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
