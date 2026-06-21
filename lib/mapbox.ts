import { env } from "./env";

export type GeocodeResult = {
  address: string;
  lat: number;
  lng: number;
  postcode?: string;
};

export async function geocode(address: string): Promise<GeocodeResult | null> {
  const token = env.mapbox.secretToken || env.mapbox.publicToken;
  if (!token) {
    // dev fallback: deterministic-ish stub roughly centered on Wise County, TX
    const hash = Array.from(address).reduce(
      (acc, c) => acc + c.charCodeAt(0),
      0,
    );
    return {
      address,
      lat: 33.234 + ((hash % 100) - 50) / 1000,
      lng: -97.6 + ((hash % 71) - 35) / 1000,
    };
  }
  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
    address,
  )}.json?access_token=${token}&country=US&limit=1`;
  const res = await fetch(url, { next: { revalidate: 60 * 60 } });
  if (!res.ok) return null;
  const json = (await res.json()) as {
    features?: Array<{
      place_name: string;
      center: [number, number];
      context?: Array<{ id: string; text: string }>;
    }>;
  };
  const f = json.features?.[0];
  if (!f) return null;
  const postcode = f.context?.find((c) => c.id.startsWith("postcode"))?.text;
  return {
    address: f.place_name,
    lng: f.center[0],
    lat: f.center[1],
    postcode,
  };
}

export async function distanceMiles(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
): Promise<number> {
  const token = env.mapbox.secretToken || env.mapbox.publicToken;
  if (!token) {
    return haversineMiles(from, to);
  }
  const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${from.lng},${from.lat};${to.lng},${to.lat}?access_token=${token}&overview=false`;
  const res = await fetch(url, { next: { revalidate: 60 * 30 } });
  if (!res.ok) return haversineMiles(from, to);
  const json = (await res.json()) as {
    routes?: Array<{ distance: number }>;
  };
  const meters = json.routes?.[0]?.distance;
  if (!meters) return haversineMiles(from, to);
  return meters / 1609.344;
}

export function haversineMiles(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
) {
  const R = 3958.8;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinDLng * sinDLng;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
