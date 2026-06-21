import "server-only";
import {
  createServerClient,
  type CookieOptions,
} from "@supabase/ssr";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";
import { env } from "../env";

export async function serverClient() {
  const cookieStore = await cookies();
  return createServerClient(env.supabase.url, env.supabase.anon, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(
        cookiesToSet: { name: string; value: string; options?: CookieOptions }[],
      ) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // server components cannot set cookies; middleware handles refresh
        }
      },
    },
  });
}

// Service-role client for trusted server work (webhooks, admin actions).
// NEVER expose this to the browser.
export function serviceClient() {
  if (!env.supabase.serviceRole) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY not configured");
  }
  return createClient(env.supabase.url, env.supabase.serviceRole, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
