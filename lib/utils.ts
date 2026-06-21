import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCents(cents: number, opts?: { withCents?: boolean }) {
  const dollars = cents / 100;
  return dollars.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: opts?.withCents === false ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function formatWeight(lbs: number) {
  if (lbs >= 2000) return `${(lbs / 2000).toFixed(1)} tons`;
  return `${lbs.toLocaleString()} lb`;
}

export function formatDistance(miles: number) {
  if (miles < 1) return `${(miles * 5280).toFixed(0)} ft`;
  return `${miles.toFixed(1)} mi`;
}

export function truckSizeForWeight(lbs: number):
  | "pickup"
  | "flatbed"
  | "gooseneck"
  | "dump" {
  if (lbs <= 1500) return "pickup";
  if (lbs <= 6000) return "flatbed";
  if (lbs <= 16000) return "gooseneck";
  return "dump";
}

export function truckSizeLabel(size: string) {
  switch (size) {
    case "pickup":
      return "Pickup truck";
    case "flatbed":
      return "Flatbed";
    case "gooseneck":
      return "Gooseneck trailer";
    case "dump":
      return "Dump / semi";
    default:
      return size;
  }
}

export function generateToken(length = 16) {
  const chars =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let out = "";
  const bytes = new Uint8Array(length);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  for (let i = 0; i < length; i++) out += chars[bytes[i] % chars.length];
  return out;
}

export function relativeTime(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d}d ago`;
}

export function windowLabel(startIso: string, endIso: string) {
  const s = new Date(startIso);
  const e = new Date(endIso);
  const sameDay = s.toDateString() === e.toDateString();
  const dayFmt: Intl.DateTimeFormatOptions = {
    weekday: "short",
    month: "short",
    day: "numeric",
  };
  const timeFmt: Intl.DateTimeFormatOptions = {
    hour: "numeric",
    minute: "2-digit",
  };
  if (sameDay) {
    return `${s.toLocaleDateString("en-US", dayFmt)} · ${s.toLocaleTimeString(
      "en-US",
      timeFmt,
    )}–${e.toLocaleTimeString("en-US", timeFmt)}`;
  }
  return `${s.toLocaleDateString("en-US", dayFmt)} ${s.toLocaleTimeString(
    "en-US",
    timeFmt,
  )} → ${e.toLocaleDateString("en-US", dayFmt)} ${e.toLocaleTimeString(
    "en-US",
    timeFmt,
  )}`;
}
