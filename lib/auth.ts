import { serverClient } from "./db/client";
import { isAdminEmail } from "./env";

export async function getSessionUser() {
  const supabase = await serverClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function requireAdmin() {
  const user = await getSessionUser();
  if (!user || !isAdminEmail(user.email)) {
    return { user: null, ok: false as const };
  }
  return { user, ok: true as const };
}
