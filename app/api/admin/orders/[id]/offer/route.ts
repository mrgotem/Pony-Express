import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { serviceClient } from "@/lib/db/client";
import { generateToken } from "@/lib/utils";
import { computeDriverPayoutCents } from "@/lib/pricing";
import { sendSms } from "@/lib/twilio";
import { driverOffer } from "@/lib/sms-templates";

const Body = z.object({ driverId: z.string().uuid() });

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { ok } = await requireAdmin();
  if (!ok) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const { id: orderId } = await params;
  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const svc = serviceClient();
  const [{ data: order }, { data: driver }] = await Promise.all([
    svc
      .from("orders")
      .select(
        "id, status, weight_lbs, truck_size, distance_miles, window_start, window_end, delivery_address, store:stores(name, address)",
      )
      .eq("id", orderId)
      .maybeSingle(),
    svc
      .from("drivers")
      .select("id, name, phone, active")
      .eq("id", parsed.data.driverId)
      .maybeSingle(),
  ]);

  if (!order) return NextResponse.json({ error: "order not found" }, { status: 404 });
  if (!driver || !driver.active)
    return NextResponse.json({ error: "driver unavailable" }, { status: 400 });

  if (order.status !== "placed" && order.status !== "assigned") {
    return NextResponse.json(
      { error: `cannot offer order in status ${order.status}` },
      { status: 400 },
    );
  }

  const store = order.store as unknown as { name: string; address: string };

  const offerToken = generateToken(20);
  const payoutCents = computeDriverPayoutCents(order.distance_miles ?? 0);

  const { data: assignment, error: aErr } = await svc
    .from("assignments")
    .insert({
      order_id: order.id,
      driver_id: driver.id,
      offer_token: offerToken,
      status: "offered",
      payout_cents: payoutCents,
    })
    .select("id")
    .single();
  if (aErr || !assignment) {
    return NextResponse.json(
      { error: aErr?.message ?? "could not create assignment" },
      { status: 500 },
    );
  }

  await svc
    .from("drivers")
    .update({ last_offered_at: new Date().toISOString() })
    .eq("id", driver.id);

  const sms = driverOffer({
    storeName: store.name,
    storeAddress: store.address,
    deliveryAddress: order.delivery_address,
    miles: order.distance_miles ?? 0,
    weightLbs: order.weight_lbs,
    truckSize: order.truck_size,
    payoutCents,
    windowStart: order.window_start,
    windowEnd: order.window_end,
    offerToken,
  });

  try {
    await sendSms(driver.phone, sms);
  } catch (err) {
    console.error("offer sms failed", err);
  }

  return NextResponse.json({ ok: true, assignmentId: assignment.id });
}
