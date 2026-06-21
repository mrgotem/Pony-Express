"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AddStoreForm() {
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
      const res = await fetch("/api/admin/stores", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          address: fd.get("address"),
          phone: fd.get("phone"),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");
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
        <Label htmlFor="name">Store name</Label>
        <Input id="name" name="name" required />
      </div>
      <div>
        <Label htmlFor="address">Full street address</Label>
        <Input id="address" name="address" required placeholder="1100 W Main St, Decatur, TX 76234" />
      </div>
      <div>
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" name="phone" type="tel" required />
      </div>
      {error && <p className="text-destructive">{error}</p>}
      <Button type="submit" disabled={busy || pending} className="w-full">
        {busy ? "Adding…" : "Add store"}
      </Button>
      <p className="text-xs text-muted-foreground">
        Address is geocoded automatically. Add products via the seed script or
        directly in Supabase for now.
      </p>
    </form>
  );
}
