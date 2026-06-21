import { Resend } from "resend";
import { env } from "./env";

let _resend: Resend | null = null;

function client() {
  if (!_resend) {
    if (!env.resend.apiKey) throw new Error("RESEND_API_KEY not configured");
    _resend = new Resend(env.resend.apiKey);
  }
  return _resend;
}

export function isResendConfigured() {
  return Boolean(env.resend.apiKey);
}

export async function sendEmail(args: {
  to: string;
  subject: string;
  html: string;
}) {
  if (!isResendConfigured()) {
    console.log("[email:fallback]", args.to, args.subject);
    return { id: "DEV_FALLBACK" };
  }
  const { data, error } = await client().emails.send({
    from: env.resend.from,
    to: args.to,
    subject: args.subject,
    html: args.html,
  });
  if (error) throw new Error(error.message);
  return { id: data?.id ?? "" };
}
