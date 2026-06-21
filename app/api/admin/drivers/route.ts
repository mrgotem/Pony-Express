import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { serviceClient } from "@/lib/db/client";
import { normalizePhone } from "@/lib/twilio";

const Body = z.object({
  name: z.string().min(1),
  phone: z.string().min(7),
  truckType: z.enum(["pickup", "flatbed", "gooseneck", "dump"]),
  capacityLbs: z.number().int().positive(),
});

export async function POST(req: Request) {
  const { ok } = await requireAdmin();
  if (!ok) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });

  const svc = serviceClient();
  const { error } = await svc.from("drivers").insert({
    name: parsed.data.name,
    phone: normalizePhone(parsed.data.phone),
    truck_type: parsed.data.truckType,
    capacity_lbs: parsed.data.capacityLbs,
    active: true,
  });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
