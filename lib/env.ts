// All env reads are intentionally non-throwing here. Modules that *need* a
// value should check it at use-time so we don't crash during build or in
// preview environments where some integrations aren't wired yet.
function optional(name: string, fallback = ""): string {
  return process.env[name] ?? fallback;
}

function intEnv(name: string, fallback: number): number {
  const v = process.env[name];
  if (!v) return fallback;
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : fallback;
}

export const env = {
  supabase: {
    url: optional("NEXT_PUBLIC_SUPABASE_URL", "https://placeholder.supabase.co"),
    anon: optional("NEXT_PUBLIC_SUPABASE_ANON_KEY", "placeholder"),
    serviceRole: optional("SUPABASE_SERVICE_ROLE_KEY"),
  },
  stripe: {
    secret: optional("STRIPE_SECRET_KEY"),
    webhookSecret: optional("STRIPE_WEBHOOK_SECRET"),
    publishable: optional("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY"),
  },
  twilio: {
    sid: optional("TWILIO_ACCOUNT_SID"),
    token: optional("TWILIO_AUTH_TOKEN"),
    from: optional("TWILIO_FROM_NUMBER"),
  },
  mapbox: {
    publicToken: optional("NEXT_PUBLIC_MAPBOX_TOKEN"),
    secretToken: optional("MAPBOX_SECRET_TOKEN"),
  },
  resend: {
    apiKey: optional("RESEND_API_KEY"),
    from: optional("RESEND_FROM_EMAIL", "Pony Express <orders@poniexpress.co>"),
  },
  app: {
    url: optional("NEXT_PUBLIC_APP_URL", "http://localhost:3000"),
    county: optional("NEXT_PUBLIC_SERVICE_COUNTY", "Wise County, TX"),
    serviceZips: optional("NEXT_PUBLIC_SERVICE_ZIPS", "")
      .split(",")
      .map((z) => z.trim())
      .filter(Boolean),
    adminEmails: optional("ADMIN_EMAIL_ALLOWLIST", "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  },
  pricing: {
    deliveryBaseCents: intEnv("DELIVERY_BASE_FEE_CENTS", 2500),
    deliveryPerMileCents: intEnv("DELIVERY_PER_MILE_CENTS", 200),
    deliveryPerLbCents: intEnv("DELIVERY_PER_LB_CENTS", 2),
    driverBaseCents: intEnv("DRIVER_BASE_PAYOUT_CENTS", 2000),
    driverPerMileCents: intEnv("DRIVER_PER_MILE_CENTS", 150),
  },
};

export function isAdminEmail(email?: string | null) {
  if (!email) return false;
  return env.app.adminEmails.includes(email.toLowerCase());
}
