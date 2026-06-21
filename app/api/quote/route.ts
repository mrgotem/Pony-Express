import { NextResponse } from "next/server";
import { z } from "zod";
import { serviceClient } from "@/lib/db/client";
import { geocode, distanceMiles } from "@/lib/mapbox";
import { buildBreakdown } from "@/lib/pricing";

const Body = z.object({
  storeId: z.string().uuid(),
  address: z.string().min(5),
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

  const supabase = serviceClient();

  const { data: store } = await supabase
    .from("stores")
    .select("id, name, address, lat, lng")
    .eq("id", parsed.data.storeId)
    .maybeSingle();
  if (!store) {
    return NextResponse.json({ error: "Store not found" }, { status: 404 });
  }

  const { data: products } = await supabase
    .from("products")
    .select("id, name, price_cents, size_lbs, store_id")
    .in(
      "id",
      parsed.data.lines.map((l) => l.productId),
    );

  if (!products || products.length !== parsed.data.lines.length) {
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
  for (const line of parsed.data.lines) {
    const p = products.find((pr) => pr.id === line.productId);
    if (!p) continue;
    subtotalCents += p.price_cents * line.qty;
    weightLbs += p.size_lbs * line.qty;
  }

  const drop = await geocode(parsed.data.address);
  if (!drop) {
    return NextResponse.json(
      { error: "We couldn't find that address — try a different format." },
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

  return NextResponse.json({
    store: { id: store.id, name: store.name },
    drop: { address: drop.address, lat: drop.lat, lng: drop.lng },
    ...breakdown,
  });
}
