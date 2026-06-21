import { NextResponse } from "next/server";
import { z } from "zod";
import { serviceClient } from "@/lib/db/client";

const Body = z.object({ tipCents: z.number().int().min(0).max(50000) });

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });

  const svc = serviceClient();
  // In production this would create a Stripe payment intent for the tip.
  // For MVP we just record it; payout flows to the driver in the weekly run.
  const { error } = await svc
    .from("orders")
    .update({ tip_cents: parsed.data.tipCents })
    .eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
