
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/supabase/admin";

const prices: Record<string, number> = {
  "Trial Day": 120,
  Weekly: 660,
  Monthly: 2600,
};

const areas = ["Mulund", "Thane", "Bhandup", "Kanjurmarg", "Vikhroli"];

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const plan = String(body.plan || "");
    const area = String(body.area || "");
    const start = String(body.start_date || "");
    const note = String(body.note || "").trim();

    if (
      name.length < 2 ||
      name.length > 80 ||
      !/^[0-9+ ()-]{8,18}$/.test(phone) ||
      !(plan in prices) ||
      !areas.includes(area) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(start) ||
      note.length > 500
    ) {
      return NextResponse.json(
        { error: "Please check the form details." },
        { status: 400 }
      );
    }

    const order_number =
      "SK-" +
      Date.now().toString().slice(-8) +
      "-" +
      Math.random().toString(36).slice(2, 5).toUpperCase();

    const { error } = await adminDb.from("orders").insert({
      order_number,
      customer_name: name,
      phone,
      plan,
      amount: prices[plan],
      delivery_area: area,
      start_date: start,
      note,
      status: "New",
    });

    if (error) {
      console.error("Order insert error:", error);
      throw error;
    }

    return NextResponse.json({ order_number });
  } catch (error) {
    console.error("Order submission error:", error);
    return NextResponse.json(
      { error: "Unable to save the order. Please try again." },
      { status: 500 }
    );
  }
}
