"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function ZipGate({
  serviceZips,
  county,
}: {
  serviceZips: string[];
  county: string;
}) {
  const router = useRouter();
  const [zip, setZip] = useState("");
  const [status, setStatus] = useState<
    "idle" | "in" | "out" | "waitlisted" | "submitting"
  >("idle");
  const [email, setEmail] = useState("");

  function check(e: React.FormEvent) {
    e.preventDefault();
    const clean = zip.trim();
    if (!/^\d{5}$/.test(clean)) {
      setStatus("idle");
      return;
    }
    if (serviceZips.length === 0 || serviceZips.includes(clean)) {
      setStatus("in");
      setTimeout(() => router.push(`/stores?zip=${clean}`), 400);
    } else {
      setStatus("out");
    }
  }

  async function joinWaitlist(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    try {
      await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ zip, email }),
      });
    } catch {}
    setStatus("waitlisted");
  }

  return (
    <div className="w-full max-w-md">
      <form onSubmit={check} className="flex gap-2">
        <Input
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={5}
          placeholder="ZIP code"
          value={zip}
          onChange={(e) => setZip(e.target.value.replace(/\D/g, ""))}
          className="text-lg h-12"
          aria-label="ZIP code"
        />
        <Button type="submit" size="lg" className="h-12">
          Check
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      {status === "in" && (
        <p className="mt-3 text-sm text-emerald-700">
          We deliver to {zip}. Loading stores…
        </p>
      )}

      {(status === "out" || status === "submitting") && (
        <div className="mt-4 rounded-md border bg-card p-4">
          <p className="text-sm">
            We're not in <span className="font-semibold">{zip}</span> yet — but
            we're building Pony Express county by county, starting with{" "}
            <span className="font-semibold">{county}</span>.
          </p>
          <form onSubmit={joinWaitlist} className="mt-3 flex gap-2">
            <Input
              type="email"
              required
              placeholder="you@ranch.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11"
            />
            <Button type="submit" disabled={status === "submitting"}>
              Notify me
            </Button>
          </form>
        </div>
      )}

      {status === "waitlisted" && (
        <p className="mt-4 text-sm text-emerald-700">
          You're on the list. We'll holler when we hit {zip}.
        </p>
      )}
    </div>
  );
}
