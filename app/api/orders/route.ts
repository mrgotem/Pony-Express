import { NextResponse } from "next/server";
import { z } from "zod";
import { serviceClient, serverClient } from "@/lib/db/client";
import { geocode, distanceMiles } from "@/lib/mapbox";
import { buildBreakdown } from "@/lib/pricing";
import { truckSizeForWeight } from "@/lib/utils";
import { stripe, isStripeConfigured } from "@/lib/stripe";
import { env } from "@/lib/env";
import { normalizePhone } from "@/lib/twilio";

const Body = z.object({
  storeId: z.string().uuid(),
  contact: z.object({
    phone: z.string().min(7),
    email: z.string().email().optional().or(z.literal("")),
    ranchName: z.string().optional().or(z.literal("")),
  }),
  delivery: z.object({
    address: z.string().min(5),
    windowStart: z.string(),
    windowEnd: z.string(),
    hasForkliftOnSite: z.boolean(),
    specialInstructions: z.string().optional().or(z.literal("")),
  }),
  lines: z
    .array(
      z.object({
        productId: z.string().uuid(),
        qty: z.number().int().positive(),
      }),
    )
    .min(1),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }
  const { storeId, contact, delivery, lines } = parsed.data;

  const svc = serviceClient();

  const { data: store } = await svc
    .from("stores")
    .select("id, name, address, lat, lng")
    .eq("id", storeId)
    .maybeSingle();
  if (!store) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  const { data: products } = await svc
    .from("products")
    .select("id, name, price_cents, size_lbs, store_id")
    .in(
      "id",
      lines.map((l) => l.productId),
    );
  if (!products || products.length !== lines.length) {
    return NextResponse.json(
      { error: "One or more products not found" },
      { status: 404 },
    );
  }
  for (const p of products) {
    if (p.store_id !== store.id) {
      return NextResponse.json(
        { error: "Cart contains items from another store" },
        { status: 400 },
      );
    }
  }

  let subtotalCents = 0;
  let weightLbs = 0;
  const itemSnapshots = lines.map((line) => {
    const p = products.find((pr) => pr.id === line.productId)!;
    subtotalCents += p.price_cents * line.qty;
    weightLbs += p.size_lbs * line.qty;
    return {
      product_id: p.id,
      qty: line.qty,
      unit_price_cents: p.price_cents,
      name_snapshot: p.name,
      size_lbs_snapshot: p.size_lbs,
    };
  });

  const drop = await geocode(delivery.address);
  if (!drop) {
    return NextResponse.json(
      { error: "We couldn't find that address." },
      { status: 422 },
    );
  }
  const miles = await distanceMiles(
    { lat: store.lat, lng: store.lng },
    { lat: drop.lat, lng: drop.lng },
  );
  const breakdown = buildBreakdown({
    subtotalCents,
    weightLbs,
    distanceMiles: miles,
  });
  const truckSize = truckSizeForWeight(weightLbs);

  // Resolve / create customer (link to logged-in user if any)
  const ssr = await serverClient();
  const {
    data: { user },
  } = await ssr.auth.getUser();

  const normPhone = normalizePhone(contact.phone);
  const { data: existingCustomer } = await svc
    .from("customers")
    .select("id, user_id")
    .eq("phone", normPhone)
    .maybeSingle();

  let customerId = existingCustomer?.id ?? null;
  if (!customerId) {
    const { data: created, error: createErr } = await svc
      .from("customers")
      .insert({
        user_id: user?.id ?? null,
        phone: normPhone,
        email: contact.email || null,
        ranch_name: contact.ranchName || null,
        default_address: drop.address,
      })
      .select("id")
      .single();
    if (createErr || !created) {
      return NextResponse.json(
        { error: createErr?.message ?? "Could not create customer" },
        { status: 500 },
      );
    }
    customerId = created.id;
  } else if (user && !existingCustomer?.user_id) {
    await svc
      .from("customers")
      .update({
        user_id: user.id,
        email: contact.email || null,
        ranch_name: contact.ranchName || null,
        default_address: drop.address,
      })
      .eq("id", customerId);
  }

  // Insert order in 'placed' (will move forward in stripe webhook)
  const { data: order, error: orderErr } = await svc
    .from("orders")
    .insert({
      customer_id: customerId,
      store_id: store.id,
      status: "placed",
      delivery_address: drop.address,
      delivery_lat: drop.lat,
      delivery_lng: drop.lng,
      distance_miles: miles,
      window_start: delivery.windowStart,
      window_end: delivery.windowEnd,
      weight_lbs: weightLbs,
      truck_size: truckSize,
      subtotal_cents: subtotalCents,
      delivery_fee_cents: breakdown.deliveryFeeCents,
      total_cents: breakdown.totalCents,
      has_forklift_on_site: delivery.hasForkliftOnSite,
      special_instructions: delivery.specialInstructions || null,
    })
    .select("id")
    .single();
  if (orderErr || !order) {
    return NextResponse.json(
      { error: orderErr?.message ?? "Could not create order" },
      { status: 500 },
    );
  }

  const itemsWithOrder = itemSnapshots.map((s) => ({
    ...s,
    order_id: order.id,
  }));
  const { error: itemsErr } = await svc.from("order_items").insert(itemsWithOrder);
  if (itemsErr) {
    return NextResponse.json({ error: itemsErr.message }, { status: 500 });
  }

  await svc.from("delivery_events").insert({
    order_id: order.id,
    event_type: "placed",
    notes: `Order placed, ${weightLbs} lb, ${miles.toFixed(1)} mi`,
  });

  // Stripe Checkout
  if (!isStripeConfigured()) {
    // dev path: skip stripe, mark order as paid-equivalent immediately for testing
    return NextResponse.json({
      orderId: order.id,
      checkoutUrl: `${env.app.url}/orders/${order.id}?dev=1`,
    });
  }

  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    success_url: `${env.app.url}/orders/${order.id}?paid=1`,
    cancel_url: `${env.app.url}/cart?cancelled=1`,
    customer_email: contact.email || undefined,
    line_items: [
      ...itemSnapshots.map((it) => ({
        price_data: {
          currency: "usd",
          product_data: { name: `${it.name_snapshot} (${it.size_lbs_snapshot} lb)` },
          unit_amount: it.unit_price_cents,
        },
        quantity: it.qty,
      })),
      {
        price_data: {
          currency: "usd",
          product_data: { name: `Delivery — ${miles.toFixed(1)} mi to ${drop.address}` },
          unit_amount: breakdown.deliveryFeeCents,
        },
        quantity: 1,
      },
    ],
    metadata: { order_id: order.id },
  });

  await svc
    .from("orders")
    .update({ checkout_session_id: session.id })
    .eq("id", order.id);

  return NextResponse.json({
    orderId: order.id,
    checkoutUrl: session.url,
  });
}
