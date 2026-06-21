import { NextResponse } from "next/server";
import { serviceClient } from "@/lib/db/client";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const svc = serviceClient();
  const { error } = await svc
    .from("assignments")
    .update({ status: "declined" })
    .eq("offer_token", token)
    .eq("status", "offered");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
