
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase/admin";

const allowedStatuses = [
  "New",
  "Confirmed",
  "Delivered",
];

export async function PATCH(
  req: Request,
  context: {
    params: { id: string } | Promise<{ id: string }>;
  }
) {
  try {
    const { id } = await context.params;
    const orderId = Number(id);

    if (!Number.isSafeInteger(orderId) || orderId <= 0) {
      return NextResponse.json(
        { error: "Invalid order ID." },
        { status: 400 }
      );
    }

    const body = await req.json();
    const status = body.status;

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

    if (error) throw error;

    return NextResponse.json({
      success: true,
      order: data,
    });
  } catch (error) {
    console.error("Order status update error:", error);

    return NextResponse.json(
      { error: "Unable to update order status." },
      { status: 500 }
    );
  }
}
