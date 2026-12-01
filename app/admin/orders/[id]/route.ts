
TypeScript

import { NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase/admin";

const allowedStatuses = ["New", "Confirmed", "Delivered"];

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const orderId = Number(id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return NextResponse.json(
        { error: "Invalid order ID." },
        { status: 400 }
      );
    }

    const body = await req.json();
    const status = String(body.status || "");

    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid order status." },
        { status: 400 }
      );
    }

    const { data, error } = await adminDb
      .from("orders")
      .update({ status })
      .eq("id", orderId)
      .select("id, status")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Unable to update order." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, order: data });
  } catch {
    return NextResponse.json(
      { error: "Unable to update order status." },
      { status: 500 }
    );
  }
}
