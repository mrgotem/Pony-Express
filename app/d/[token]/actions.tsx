"use client";

import { useState, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Camera, Package } from "lucide-react";

export function DriverJobActions({
  token,
  status,
  podUrl,
}: {
  token: string;
  status: string;
  orderStatus: string;
  podUrl: string | null;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<null | "accept" | "decline" | "pickup" | "deliver">(null);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  async function action(kind: "accept" | "decline" | "pickup" | "deliver", body?: FormData) {
    setBusy(kind);
    setError(null);
    try {
      const res = await fetch(`/api/d/${token}/${kind}`, {
        method: "POST",
        body: body ?? undefined,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Action failed");
      startTransition(() => router.refresh());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(null);
    }
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreviewUrl(URL.createObjectURL(file));
    const fd = new FormData();
    fd.append("photo", file);
    await action("deliver", fd);
  }

  return (
    <div className="mt-6 space-y-3 sticky bottom-4">
      {error && (
        <p className="rounded-md bg-destructive/10 text-destructive p-3 text-sm">
          {error}
        </p>
      )}

      {status === "offered" && (
        <div className="grid grid-cols-2 gap-2">
          <Button
            size="xl"
            onClick={() => action("accept")}
            disabled={!!busy || pending}
          >
            <CheckCircle2 className="h-5 w-5" />
            {busy === "accept" ? "Claiming…" : "Accept job"}
          </Button>
          <Button
            size="xl"
            variant="outline"
            onClick={() => action("decline")}
            disabled={!!busy || pending}
          >
            {busy === "decline" ? "…" : "Pass"}
          </Button>
        </div>
      )}

      {status === "accepted" && (
        <Button
          size="xl"
          className="w-full"
          onClick={() => action("pickup")}
          disabled={!!busy || pending}
          variant="accent"
        >
          <Package className="h-5 w-5" />
          {busy === "pickup" ? "Marking…" : "Picked up the load"}
        </Button>
      )}

      {status === "picked_up" && (
        <>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFile}
          />
          <Button
            size="xl"
            className="w-full"
            onClick={() => fileRef.current?.click()}
            disabled={!!busy || pending}
          >
            <Camera className="h-5 w-5" />
            {busy === "deliver" ? "Uploading…" : "Delivered — take POD photo"}
          </Button>
          {previewUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="POD preview"
              className="mt-2 rounded-lg border w-full"
            />
          )}
        </>
      )}

      {status === "delivered" && (
        <div className="rounded-lg border bg-emerald-50 p-4 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
          <p className="font-semibold mt-1">Delivered. Nice work.</p>
          {podUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={podUrl} alt="POD" className="mt-3 rounded border" />
          )}
        </div>
      )}

      {(status === "declined" || status === "expired") && (
        <div className="rounded-lg border bg-card p-4 text-center text-sm text-muted-foreground">
          This job is no longer assigned to you.
        </div>
      )}
    </div>
  );
}
