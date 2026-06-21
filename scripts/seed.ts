/**
 * Pony Express seed script.
 *
 * Usage:
 *   1. Run the SQL migrations against your Supabase project first (or use `supabase db push`).
 *   2. Set NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY in your .env.local
 *   3. npm run seed
 *
 * Seeds 3 feed stores in Wise County, TX with a representative bagged-feed catalog,
 * plus 5 driver records (use real phone numbers in production).
 */

import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}
const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const STORES: Array<{
  name: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  hours: Record<string, string>;
}> = [
  {
    name: "Decatur Feed & Supply",
    address: "1100 S Trinity St, Decatur, TX 76234",
    lat: 33.2278,
    lng: -97.585,
    phone: "(940) 555-0110",
    hours: {
      mon: "7:00–6:00",
      tue: "7:00–6:00",
      wed: "7:00–6:00",
      thu: "7:00–6:00",
      fri: "7:00–6:00",
      sat: "7:00–4:00",
      sun: "closed",
    },
  },
  {
    name: "Bowie Feed Co.",
    address: "405 N Mason St, Bowie, TX 76230",
    lat: 33.5604,
    lng: -97.8455,
    phone: "(940) 555-0220",
    hours: {
      mon: "7:30–5:30",
      tue: "7:30–5:30",
      wed: "7:30–5:30",
      thu: "7:30–5:30",
      fri: "7:30–5:30",
      sat: "8:00–2:00",
      sun: "closed",
    },
  },
  {
    name: "Bridgeport Ag Center",
    address: "910 Halsell St, Bridgeport, TX 76426",
    lat: 33.21,
    lng: -97.756,
    phone: "(940) 555-0330",
    hours: {
      mon: "7:00–6:00",
      tue: "7:00–6:00",
      wed: "7:00–6:00",
      thu: "7:00–6:00",
      fri: "7:00–6:00",
      sat: "7:00–3:00",
      sun: "closed",
    },
  },
];

type ProductSeed = {
  name: string;
  brand: string;
  category: string;
  sizeLbs: number;
  priceCents: number;
};

const CATALOG: ProductSeed[] = [
  // Cattle
  { name: "Range Cubes 20% Protein", brand: "Purina", category: "Cattle", sizeLbs: 50, priceCents: 1899 },
  { name: "All-Stock Sweet Feed 12%", brand: "Purina", category: "Cattle", sizeLbs: 50, priceCents: 1499 },
  { name: "Wind & Rain Mineral", brand: "Purina", category: "Cattle", sizeLbs: 50, priceCents: 3499 },
  { name: "Accuration Hi-Energy", brand: "Purina", category: "Cattle", sizeLbs: 50, priceCents: 2499 },
  // Horse
  { name: "Strategy Healthy Edge", brand: "Purina", category: "Horse", sizeLbs: 50, priceCents: 2899 },
  { name: "Omolene 200", brand: "Purina", category: "Horse", sizeLbs: 50, priceCents: 2799 },
  // Sheep / Goat
  { name: "Goat Chow 16%", brand: "Purina", category: "Sheep & Goat", sizeLbs: 50, priceCents: 2199 },
  { name: "Honor Show Lamb", brand: "Purina", category: "Sheep & Goat", sizeLbs: 50, priceCents: 2599 },
  // Poultry
  { name: "Layena Pellets", brand: "Purina", category: "Poultry", sizeLbs: 50, priceCents: 2299 },
  { name: "Flock Raiser Crumbles", brand: "Purina", category: "Poultry", sizeLbs: 50, priceCents: 2399 },
  // Hay
  { name: "Coastal Bermuda Square Bale", brand: "Local", category: "Hay", sizeLbs: 50, priceCents: 1199 },
  { name: "Alfalfa Square Bale", brand: "Local", category: "Hay", sizeLbs: 60, priceCents: 1899 },
];

const DRIVERS = [
  { name: "Hank Calloway", phone: "+19405550101", truckType: "pickup" as const, capacity: 1500 },
  { name: "Maria Estrada", phone: "+19405550102", truckType: "flatbed" as const, capacity: 6000 },
  { name: "Bo Witherspoon", phone: "+19405550103", truckType: "gooseneck" as const, capacity: 14000 },
  { name: "Junior Pickett", phone: "+19405550104", truckType: "pickup" as const, capacity: 2000 },
  { name: "Della Faye Nash", phone: "+19405550105", truckType: "dump" as const, capacity: 20000 },
];

async function upsertStore(s: (typeof STORES)[number]) {
  const { data: existing } = await supabase
    .from("stores")
    .select("id")
    .eq("name", s.name)
    .maybeSingle();
  if (existing) return existing.id as string;
  const { data, error } = await supabase
    .from("stores")
    .insert({
      name: s.name,
      address: s.address,
      lat: s.lat,
      lng: s.lng,
      phone: s.phone,
      hours_json: s.hours,
      active: true,
    })
    .select("id")
    .single();
  if (error || !data) throw error;
  return data.id as string;
}

async function seedProducts(storeId: string) {
  for (const p of CATALOG) {
    const { data: existing } = await supabase
      .from("products")
      .select("id")
      .eq("store_id", storeId)
      .eq("name", p.name)
      .maybeSingle();
    if (existing) continue;
    await supabase.from("products").insert({
      store_id: storeId,
      name: p.name,
      brand: p.brand,
      category: p.category,
      size_lbs: p.sizeLbs,
      price_cents: p.priceCents,
      active: true,
    });
  }
}

async function seedDrivers() {
  for (const d of DRIVERS) {
    const { data: existing } = await supabase
      .from("drivers")
      .select("id")
      .eq("phone", d.phone)
      .maybeSingle();
    if (existing) continue;
    await supabase.from("drivers").insert({
      name: d.name,
      phone: d.phone,
      truck_type: d.truckType,
      capacity_lbs: d.capacity,
      active: true,
    });
  }
}

async function main() {
  console.log("Seeding Pony Express…");
  for (const s of STORES) {
    const id = await upsertStore(s);
    await seedProducts(id);
    console.log(`  ✓ ${s.name}`);
  }
  await seedDrivers();
  console.log(`  ✓ ${DRIVERS.length} drivers`);
  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
