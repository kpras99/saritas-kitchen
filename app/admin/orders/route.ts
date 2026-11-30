

import { NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Calculate today's date in Indian Standard Time.
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    const start = new Date(`${today}T00:00:00+05:30`);
    const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

    const { data: orders, error } = await adminDb
      .from("orders")
      .select(
        "id, order_number, customer_name, phone, plan, delivery_area, created_at, status, amount, note"
      )
      .gte("created_at", start.toISOString())
      .lt("created_at", end.toISOString())
      .order("created_at", { ascending: false });

    if (error) throw error;

    const plans: Record<string, number> = {
      "Trial Day": 0,
      Weekly: 0,
      Monthly: 0,
    };

    let value = 0;

    for (const order of orders ?? []) {
      value += Number(order.amount) || 0;
      if (order.plan in plans) {
        plans[order.plan]++;
      }
    }

    return NextResponse.json({
      orders: orders ?? [],
      total: orders?.length ?? 0,
      value,
      plans,
    });
  } catch (error) {
    console.error("Admin orders error:", error);
    return NextResponse.json(
      { error: "Unable to load orders." },
      { status: 500 }
    );
  }
}
