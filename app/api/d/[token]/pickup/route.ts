import { NextResponse } from "next/server";
import { serviceClient } from "@/lib/db/client";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const svc = serviceClient();

  const { data: assignment } = await svc
    .from("assignments")
    .select("id, order_id, status, driver:drivers(name)")
    .eq("offer_token", token)
    .maybeSingle();
  if (!assignment)
    return NextResponse.json({ error: "not found" }, { status: 404 });
  if (assignment.status !== "accepted") {
    return NextResponse.json(
      { error: "must accept first" },
      { status: 400 },
    );
  }

  await svc
    .from("assignments")
    .update({ status: "picked_up", picked_up_at: new Date().toISOString() })
    .eq("id", assignment.id);

  await svc
    .from("orders")
    .update({ status: "picked_up" })
    .eq("id", assignment.order_id);

  const driver = assignment.driver as unknown as { name: string };
  await svc.from("delivery_events").insert({
    order_id: assignment.order_id,
    event_type: "pickup",
    notes: `Picked up by ${driver.name}`,
  });

  return NextResponse.json({ ok: true });
}
