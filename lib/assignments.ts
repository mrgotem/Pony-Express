import "server-only";
import { serviceClient } from "@/lib/db/client";
import { sendSms } from "@/lib/twilio";
import {
  customerAssigned,
  driverAssignedConfirm,
  driverTaken,
} from "@/lib/sms-templates";

export async function acceptAssignment(args: {
  assignmentId: string;
  orderId: string;
  offerToken: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
}) {
  const svc = serviceClient();

  // Atomic-ish acceptance: only accept if assignment still offered
  const { data: updatedAssignment } = await svc
    .from("assignments")
    .update({ status: "accepted", accepted_at: new Date().toISOString() })
    .eq("id", args.assignmentId)
    .eq("status", "offered")
    .select("id")
    .maybeSingle();
  if (!updatedAssignment) {
    try {
      await sendSms(args.driverPhone, driverTaken());
    } catch {}
    return;
  }

  // Cancel any other 'offered' for this order
  await svc
    .from("assignments")
    .update({ status: "expired" })
    .eq("order_id", args.orderId)
    .neq("id", args.assignmentId)
    .eq("status", "offered");

  const { data: order } = await svc
    .from("orders")
    .update({ status: "assigned" })
    .eq("id", args.orderId)
    .select("id, customer_id, window_start, window_end")
    .single();

  await svc.from("delivery_events").insert({
    order_id: args.orderId,
    event_type: "assigned",
    notes: `Assigned to ${args.driverName}`,
  });

  try {
    await sendSms(
      args.driverPhone,
      driverAssignedConfirm({
        orderId: args.orderId,
        offerToken: args.offerToken,
      }),
    );
  } catch {}

  if (order) {
    const { data: customer } = await svc
      .from("customers")
      .select("phone")
      .eq("id", order.customer_id)
      .maybeSingle();
    if (customer?.phone) {
      try {
        await sendSms(
          customer.phone,
          customerAssigned({
            driverName: args.driverName,
            orderId: args.orderId,
            windowStart: order.window_start,
            windowEnd: order.window_end,
          }),
        );
      } catch {}
    }
  }
}
