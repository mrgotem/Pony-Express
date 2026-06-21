import { NextResponse } from "next/server";
import { serviceClient } from "@/lib/db/client";
import { acceptAssignment } from "@/lib/assignments";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const svc = serviceClient();

  const { data: assignment } = await svc
    .from("assignments")
    .select("id, order_id, offer_token, status, driver:drivers(id, name, phone)")
    .eq("offer_token", token)
    .maybeSingle();

  if (!assignment)
    return NextResponse.json({ error: "not found" }, { status: 404 });
  if (assignment.status !== "offered") {
    return NextResponse.json(
      { error: "job already handled" },
      { status: 400 },
    );
  }

  const driver = assignment.driver as unknown as {
    id: string;
    name: string;
    phone: string;
  };
  await acceptAssignment({
    assignmentId: assignment.id,
    orderId: assignment.order_id,
    offerToken: assignment.offer_token,
    driverId: driver.id,
    driverName: driver.name,
    driverPhone: driver.phone,
  });

  return NextResponse.json({ ok: true });
}
