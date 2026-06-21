import twilio from "twilio";
import { env } from "./env";

let _client: twilio.Twilio | null = null;

function client() {
  if (!_client) {
    if (!env.twilio.sid || !env.twilio.token) {
      throw new Error("Twilio credentials not configured");
    }
    _client = twilio(env.twilio.sid, env.twilio.token);
  }
  return _client;
}

export function isTwilioConfigured() {
  return Boolean(env.twilio.sid && env.twilio.token && env.twilio.from);
}

export async function sendSms(to: string, body: string) {
  if (!isTwilioConfigured()) {
    // graceful fallback in dev so we don't crash before twilio is wired
    console.log("[sms:fallback]", to, body);
    return { sid: "DEV_FALLBACK", to, body };
  }
  const msg = await client().messages.create({
    from: env.twilio.from,
    to,
    body,
  });
  return { sid: msg.sid, to, body };
}

export function normalizePhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  if (input.startsWith("+")) return input;
  return `+${digits}`;
}
