import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { serviceClient } from "@/lib/db/client";
import { geocode } from "@/lib/mapbox";

const Body = z.object({
  name: z.string().min(1),
  address: z.string().min(5),
  phone: z.string().min(7),
});

export async function POST(req: Request) {
  const { ok } = await requireAdmin();
  if (!ok) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });

  const loc = await geocode(parsed.data.address);
  if (!loc) {
    return NextResponse.json(
      { error: "Could not geocode that address" },
      { status: 422 },
    );
  }

  const svc = serviceClient();
  const { error } = await svc.from("stores").insert({
    name: parsed.data.name,
    address: loc.address,
    lat: loc.lat,
    lng: loc.lng,
    phone: parsed.data.phone,
    active: true,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
