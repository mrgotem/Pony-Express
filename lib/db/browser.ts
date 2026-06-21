"use client";

import { createBrowserClient } from "@supabase/ssr";
import { env } from "../env";

export function browserClient() {
  return createBrowserClient(env.supabase.url, env.supabase.anon);
}
