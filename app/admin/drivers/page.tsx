import { serviceClient } from "@/lib/db/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AddDriverForm } from "./add-driver-form";
import { relativeTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DriversPage() {
  const svc = serviceClient();
  const { data: drivers } = await svc
    .from("drivers")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <main className="container py-8 grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <h1 className="text-3xl font-serif font-bold">Drivers</h1>
        <p className="text-muted-foreground text-sm">
          {drivers?.length ?? 0} on the roster.
        </p>
        <div className="mt-6 grid sm:grid-cols-2 gap-3">
          {drivers?.map((d) => (
            <Card key={d.id}>
              <CardContent className="p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{d.name}</p>
                  <Badge variant={d.active ? "success" : "secondary"}>
                    {d.active ? "Active" : "Off"}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{d.phone}</p>
                <div className="text-xs flex gap-2 flex-wrap">
                  <Badge variant="outline">{d.truck_type}</Badge>
                  <Badge variant="outline">{d.capacity_lbs.toLocaleString()} lb</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Last offered:{" "}
                  {d.last_offered_at ? relativeTime(d.last_offered_at) : "never"}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      <div>
        <Card>
          <CardContent className="p-5">
            <h2 className="font-serif text-lg mb-3">Add a driver</h2>
            <AddDriverForm />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
