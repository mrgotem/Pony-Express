"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AddDriverForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/admin/drivers", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          phone: fd.get("phone"),
          truckType: fd.get("truck_type"),
          capacityLbs: Number(fd.get("capacity_lbs") || 0),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not add driver");
      e.currentTarget.reset();
      startTransition(() => router.refresh());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 text-sm">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" required />
      </div>
      <div>
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" name="phone" type="tel" required placeholder="(940) 555-0123" />
      </div>
      <div>
        <Label htmlFor="truck_type">Truck type</Label>
        <select
          id="truck_type"
          name="truck_type"
          defaultValue="pickup"
          className="flex h-11 w-full rounded-md border border-input bg-background px-3"
        >
          <option value="pickup">Pickup (1500 lb)</option>
          <option value="flatbed">Flatbed (6000 lb)</option>
          <option value="gooseneck">Gooseneck (16000 lb)</option>
          <option value="dump">Dump / semi</option>
        </select>
      </div>
      <div>
        <Label htmlFor="capacity_lbs">Capacity (lb)</Label>
        <Input id="capacity_lbs" name="capacity_lbs" type="number" defaultValue={1500} />
      </div>
      {error && <p className="text-destructive">{error}</p>}
      <Button type="submit" disabled={busy || pending} className="w-full">
        {busy ? "Adding…" : "Add driver"}
      </Button>
    </form>
  );
}
