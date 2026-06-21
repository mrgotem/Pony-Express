import { env } from "./env";

export type PriceBreakdown = {
  subtotalCents: number;
  weightLbs: number;
  distanceMiles: number;
  deliveryFeeCents: number;
  driverPayoutCents: number;
  totalCents: number;
};

export function computeDeliveryFeeCents(
  distanceMiles: number,
  weightLbs: number,
) {
  return (
    env.pricing.deliveryBaseCents +
    Math.round(distanceMiles * env.pricing.deliveryPerMileCents) +
    Math.round(weightLbs * env.pricing.deliveryPerLbCents)
  );
}

export function computeDriverPayoutCents(distanceMiles: number) {
  return (
    env.pricing.driverBaseCents +
    Math.round(distanceMiles * env.pricing.driverPerMileCents)
  );
}

export function buildBreakdown(args: {
  subtotalCents: number;
  weightLbs: number;
  distanceMiles: number;
}): PriceBreakdown {
  const deliveryFeeCents = computeDeliveryFeeCents(
    args.distanceMiles,
    args.weightLbs,
  );
  const driverPayoutCents = computeDriverPayoutCents(args.distanceMiles);
  return {
    subtotalCents: args.subtotalCents,
    weightLbs: args.weightLbs,
    distanceMiles: args.distanceMiles,
    deliveryFeeCents,
    driverPayoutCents,
    totalCents: args.subtotalCents + deliveryFeeCents,
  };
}
