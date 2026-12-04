
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const now = new Date();
    const ist = new Date(now.getTime() + 330 * 60 * 1000);

    const year = ist.getUTCFullYear();
    const month = ist.getUTCMonth();
    const day = ist.getUTCDate();

    const start = new Date(
      Date.UTC(year, month, day) - 330 * 60 * 1000
    );

    const end = new Date(
      Date.UTC(year, month, day + 1) - 330 * 60 * 1000
    );

    const { data: orders, error } = await adminDb
      .from("orders")
      .select("*")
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

    for (const order of orders || []) {
      plans[order.plan] = (plans[order.plan] || 0) + 1;
      value += Number(order.amount || 0);
    }

    return NextResponse.json({
      orders: orders || [],
      total: orders?.length || 0,
      value,
      plans,
    });
  } catch (error) {
    console.error("Admin orders error:", error);

    return NextResponse.json(
      { error: "Could not load orders." },
      { status: 500 }
    );
  }
}
