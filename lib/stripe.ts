import Stripe from "stripe";
import { env } from "./env";

let _stripe: Stripe | null = null;

export function stripe() {
  if (!_stripe) {
    if (!env.stripe.secret) {
      throw new Error("STRIPE_SECRET_KEY not configured");
    }
    _stripe = new Stripe(env.stripe.secret, {
      typescript: true,
    });
  }
  return _stripe;
}

export function isStripeConfigured() {
  return Boolean(env.stripe.secret);
}
