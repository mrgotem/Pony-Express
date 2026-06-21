import type { Metadata, Viewport } from "next";
import "./globals.css";
import { env } from "@/lib/env";

export const metadata: Metadata = {
  title: "Pony Express — Same-Day Cattle Feed Delivery",
  description:
    "Bagged feed, range cubes, hay and supplements delivered to your ranch. Order from local feed stores, we bring the truck.",
  metadataBase: new URL(env.app.url),
  openGraph: {
    title: "Pony Express — Cattle Feed, Delivered.",
    description:
      "Same-day cattle feed delivery from your local feed store. Big trucks, big orders, no waiting in line.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#9a4c14",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
