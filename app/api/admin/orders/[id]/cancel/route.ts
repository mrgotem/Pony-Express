import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { serviceClient } from "@/lib/db/client";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { ok } = await requireAdmin();
  if (!ok) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const { id: orderId } = await params;
  const svc = serviceClient();

  const { error } = await svc
    .from("orders")
    .update({ status: "cancelled" })
    .eq("id", orderId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await svc.from("delivery_events").insert({
    order_id: orderId,
    event_type: "cancelled",
    notes: "Cancelled by admin",
  });

  await svc
    .from("assignments")
    .update({ status: "expired" })
    .eq("order_id", orderId)
    .in("status", ["offered", "accepted"]);

  return NextResponse.json({ ok: true });
}
