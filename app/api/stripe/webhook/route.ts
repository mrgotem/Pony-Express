import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe, isStripeConfigured } from "@/lib/stripe";
import { serviceClient } from "@/lib/db/client";
import { sendSms } from "@/lib/twilio";
import { sendEmail } from "@/lib/resend";
import { customerOrderPlaced } from "@/lib/sms-templates";
import { orderReceiptHtml } from "@/lib/emails";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json({ ok: true, skipped: "stripe not configured" });
  }

  const sig = req.headers.get("stripe-signature");
  if (!sig) return NextResponse.json({ error: "no signature" }, { status: 400 });

  const buf = Buffer.from(await req.arrayBuffer());
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(buf, sig, env.stripe.webhookSecret);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "bad signature";
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.order_id;
    if (orderId) {
      await finalizeOrder({
        orderId,
        paymentIntentId:
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id ?? null,
      });
    }
  }

  return NextResponse.json({ received: true });
}

async function finalizeOrder(args: {
  orderId: string;
  paymentIntentId: string | null;
}) {
  const svc = serviceClient();
  const { data: order } = await svc
    .from("orders")
    .select(
      "id, customer_id, store_id, status, delivery_address, window_start, window_end, subtotal_cents, delivery_fee_cents, total_cents, payment_intent_id",
    )
    .eq("id", args.orderId)
    .maybeSingle();

  if (!order) return;

  // idempotency: if already past 'placed', skip notifications
  if (order.payment_intent_id) return;

  await svc
    .from("orders")
    .update({ payment_intent_id: args.paymentIntentId })
    .eq("id", order.id);

  const [{ data: customer }, { data: store }, { data: items }] =
    await Promise.all([
      svc
        .from("customers")
        .select("phone, email, ranch_name")
        .eq("id", order.customer_id)
        .maybeSingle(),
      svc
        .from("stores")
        .select("name")
        .eq("id", order.store_id)
        .maybeSingle(),
      svc
        .from("order_items")
        .select("name_snapshot, qty, size_lbs_snapshot, unit_price_cents")
        .eq("order_id", order.id),
    ]);

  if (customer?.phone) {
    try {
      await sendSms(
        customer.phone,
        customerOrderPlaced({
          ranchName: customer.ranch_name,
          orderId: order.id,
          totalCents: order.total_cents,
        }),
      );
    } catch (e) {
      console.error("sms receipt failed", e);
    }
  }

  if (customer?.email) {
    try {
      await sendEmail({
        to: customer.email,
        subject: `Pony Express: order received (${formatCurrencyShort(order.total_cents)})`,
        html: orderReceiptHtml({
          orderId: order.id,
          ranchName: customer.ranch_name ?? null,
          storeName: store?.name ?? "your feed store",
          deliveryAddress: order.delivery_address,
          windowStart: order.window_start,
          windowEnd: order.window_end,
          items: (items ?? []).map((i) => ({
            name: i.name_snapshot,
            qty: i.qty,
            sizeLbs: i.size_lbs_snapshot,
            lineTotalCents: i.unit_price_cents * i.qty,
          })),
          subtotalCents: order.subtotal_cents,
          deliveryFeeCents: order.delivery_fee_cents,
          totalCents: order.total_cents,
          trackingUrl: `${env.app.url}/orders/${order.id}`,
        }),
      });
    } catch (e) {
      console.error("email receipt failed", e);
    }
  }
}

function formatCurrencyShort(cents: number) {
  return `$${(cents / 100).toFixed(0)}`;
}
