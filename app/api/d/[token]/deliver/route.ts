import { NextResponse } from "next/server";
import { serviceClient } from "@/lib/db/client";
import { sendSms } from "@/lib/twilio";
import { customerDelivered } from "@/lib/sms-templates";

export const runtime = "nodejs";

export async function POST(
  req: Request,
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
  if (assignment.status !== "picked_up") {
    return NextResponse.json(
      { error: "must mark picked-up first" },
      { status: 400 },
    );
  }

  // Upload photo if present
  let podUrl: string | null = null;
  const form = await req.formData().catch(() => null);
  const photo = form?.get("photo");
  if (photo && photo instanceof File && photo.size > 0) {
    const ext = (photo.type.split("/")[1] || "jpg").replace(/[^a-z0-9]/g, "");
    const path = `${assignment.order_id}/${Date.now()}.${ext}`;
    const buf = Buffer.from(await photo.arrayBuffer());
    const { error: upErr } = await svc.storage
      .from("pod")
      .upload(path, buf, { contentType: photo.type, upsert: true });
    if (!upErr) {
      const { data } = svc.storage.from("pod").getPublicUrl(path);
      podUrl = data.publicUrl;
    } else {
      console.error("pod upload failed", upErr);
    }
  }

  await svc
    .from("assignments")
    .update({
      status: "delivered",
      delivered_at: new Date().toISOString(),
      pod_photo_url: podUrl,
    })
    .eq("id", assignment.id);

  await svc
    .from("orders")
    .update({ status: "delivered" })
    .eq("id", assignment.order_id);

  await svc.from("delivery_events").insert({
    order_id: assignment.order_id,
    event_type: "delivered",
    photo_url: podUrl,
    notes: `Delivered by ${(assignment.driver as unknown as { name: string }).name}`,
  });

  // SMS customer
  const { data: order } = await svc
    .from("orders")
    .select("customer_id")
    .eq("id", assignment.order_id)
    .maybeSingle();
  if (order) {
    const { data: customer } = await svc
      .from("customers")
      .select("phone")
      .eq("id", order.customer_id)
      .maybeSingle();
    if (customer?.phone) {
      try {
        await sendSms(
          customer.phone,
          customerDelivered({ orderId: assignment.order_id }),
        );
      } catch {}
    }
  }

  return NextResponse.json({ ok: true, podUrl });
}
