import { NextResponse } from "next/server";
import { serviceClient } from "@/lib/db/client";
import { sendSms } from "@/lib/twilio";
import { driverTaken, driverUnknownReply } from "@/lib/sms-templates";
import { acceptAssignment } from "@/lib/assignments";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  const form = await req.formData();
  const from = (form.get("From") || "").toString();
  const bodyRaw = (form.get("Body") || "").toString();
  const body = bodyRaw.trim().toLowerCase();

  const svc = serviceClient();
  const { data: driver } = await svc
    .from("drivers")
    .select("id, name, phone")
    .eq("phone", from)
    .maybeSingle();

  if (!driver) {
    return twiml(""); // unknown sender, silently ignore
  }

  if (!["yes", "y", "no", "n", "stop", "drive"].includes(body)) {
    try {
      await sendSms(driver.phone, driverUnknownReply());
    } catch {}
    return twiml("");
  }

  if (body === "no" || body === "n") {
    // decline the most recent offered assignment for this driver
    const { data: offered } = await svc
      .from("assignments")
      .select("id, order_id")
      .eq("driver_id", driver.id)
      .eq("status", "offered")
      .order("offered_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (offered) {
      await svc.from("assignments").update({ status: "declined" }).eq("id", offered.id);
    }
    return twiml("");
  }

  if (body === "yes" || body === "y") {
    const { data: offered } = await svc
      .from("assignments")
      .select("id, order_id, offer_token")
      .eq("driver_id", driver.id)
      .eq("status", "offered")
      .order("offered_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!offered) {
      try {
        await sendSms(driver.phone, driverTaken());
      } catch {}
      return twiml("");
    }

    await acceptAssignment({
      assignmentId: offered.id,
      orderId: offered.order_id,
      offerToken: offered.offer_token,
      driverId: driver.id,
      driverName: driver.name,
      driverPhone: driver.phone,
    });
    return twiml("");
  }

  return twiml("");
}

function twiml(message: string) {
  const xml = message
    ? `<Response><Message>${escape(message)}</Message></Response>`
    : `<Response></Response>`;
  return new NextResponse(xml, {
    status: 200,
    headers: { "content-type": "text/xml" },
  });
}

function escape(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

