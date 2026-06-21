import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const json = await req.json().catch(() => ({}));
  // V1: log and email-self via Resend if configured. Schema deferred.
  console.log("[waitlist]", json);
  return NextResponse.json({ ok: true });
}
