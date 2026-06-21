import { env } from "./env";
import { formatCents, windowLabel } from "./utils";

const APP = env.app.url.replace(/\/$/, "");

export function customerOrderPlaced(args: {
  ranchName: string | null;
  orderId: string;
  totalCents: number;
}) {
  const name = args.ranchName ? args.ranchName.split(" ")[0] : "y'all";
  return `Pony Express: Order received, ${name}! ${formatCents(
    args.totalCents,
  )}. We're lining up a truck. Track: ${APP}/orders/${args.orderId}`;
}

export function customerAssigned(args: {
  driverName: string;
  orderId: string;
  windowStart: string;
  windowEnd: string;
}) {
  return `Pony Express: ${args.driverName} is on your delivery, window ${windowLabel(
    args.windowStart,
    args.windowEnd,
  )}. ${APP}/orders/${args.orderId}`;
}

export function customerDelivered(args: { orderId: string }) {
  return `Pony Express: Delivered. Photo proof + tip your driver: ${APP}/orders/${args.orderId}`;
}

export function driverOffer(args: {
  storeName: string;
  storeAddress: string;
  deliveryAddress: string;
  miles: number;
  weightLbs: number;
  truckSize: string;
  payoutCents: number;
  windowStart: string;
  windowEnd: string;
  offerToken: string;
}) {
  return [
    `Pony Express job:`,
    `Pickup: ${args.storeName} (${args.storeAddress})`,
    `Drop: ${args.deliveryAddress}`,
    `${args.miles.toFixed(1)} mi · ${args.weightLbs} lb · ${args.truckSize}`,
    `Window: ${windowLabel(args.windowStart, args.windowEnd)}`,
    `Payout: ${formatCents(args.payoutCents)}`,
    `Accept: ${APP}/d/${args.offerToken}`,
    `Or reply YES to claim, NO to skip.`,
  ].join("\n");
}

export function driverAssignedConfirm(args: {
  orderId: string;
  offerToken: string;
}) {
  return `Pony Express: You got it. Job details: ${APP}/d/${args.offerToken}`;
}

export function driverTaken() {
  return `Pony Express: Sorry — that job was already claimed by another driver.`;
}

export function driverUnknownReply() {
  return `Pony Express: Reply YES on an active offer to claim. Reply STOP to opt out.`;
}
