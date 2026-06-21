import { NextResponse } from "next/server";
import { serverClient } from "@/lib/db/client";

export async function POST() {
  const supabase = await serverClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/", process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"));
}

export const GET = POST;
