
"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";

type Order = {
  id: number;
  order_number: string;
  customer_name: string;
  plan: string;
  delivery_area: string;
  created_at: string;
  status: string;
  amount: number;
  phone: string;
  note: string | null;
};

type Data = {
  orders: Order[];
  total: number;
  value: number;
  plans: Record<string, number>;
};

export default function Dashboard() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const router = useRouter();

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  async function load() {
    try {
      const r = await fetch("/api/admin/orders", {
        cache: "no-store",
      });

      if (!r.ok) {
        throw new Error("Session expired or access denied.");
      }

      setData(await r.json());
      setError("");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not load."
      );
    }
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, []);

  async function update(id: number, status: string) {
    const r = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    if (!r.ok) {
      setError("Status update failed.");
      return;
    }

    load();
  }

  async function logout() {
    setLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      setError("Logout failed. Please try again.");
      setLoggingOut(false);
      return;
    }

    router.replace("/owner-login");
    router.refresh();
  }

  return (
    <>
      <header className="hero">
        <div className="topline">
          <div>
            <div className="eyebrow">Owner dashboard</div>
            <h1>OrderMitra</h1>
            <p>Today's lunch orders • Mumbai</p>
          </div>

          <div style={{
            display: "flex",
            gap: "10px",
            flexWrap: "wrap"
          }}>
            <a href="/" className="btn">View website</a>

            <button
              type="button"
              className="btn"
              onClick={logout}
              disabled={loggingOut}
            >
              {loggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
        </div>
      </header>

      <section className="section">
        <div className="stats">
          <div className="stat">
            <small>Total orders today</small>
            <strong>{data?.total ?? "—"}</strong>
          </div>

          <div className="stat">
            <small>Order value today</small>
            <strong>₹{(data?.value ?? 0).toLocaleString("en-IN")}</strong>
          </div>

          <div className="stat">
            <small>Last refresh</small>
            <strong style={{ fontSize: "1rem" }}>
              {new Date().toLocaleTimeString("en-IN")}
            </strong>
          </div>
        </div>
      </section>

      <section className="section panel">
        <h2>Orders by plan</h2>

        <div className="plan-grid">
          {["Trial Day", "Weekly", "Monthly"].map((p) => (
            <div className="plan" key={p}>
              <b>{p}</b>
              <div className="price">{data?.plans?.[p] ?? 0}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="topline">
          <h2>Today's orders</h2>
          <small>Auto-refreshes every 5 seconds</small>
        </div>

        {error && <p role="alert">{error}</p>}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Plan</th>
                <th>Area</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {data?.orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <b>{o.order_number}</b>
                    <br />
                    <small>₹{o.amount}</small>
                  </td>

                  <td>
                    {o.customer_name}
                    <br />
                    <small>{o.phone}</small>
                  </td>

                  <td>{o.plan}</td>
                  <td>{o.delivery_area}</td>

                  <td>
                    {new Date(o.created_at).toLocaleTimeString(
                      "en-IN",
                      { hour: "2-digit", minute: "2-digit" }
                    )}
                  </td>

                  <td>
                    <select
                      value={o.status}
                      onChange={(e) => update(o.id, e.target.value)}
                      aria-label={`Status for ${o.order_number}`}
                    >
                      <option>New</option>
                      <option>Confirmed</option>
                      <option>Delivered</option>
                    </select>
                  </td>
                </tr>
              ))}

              {data && data.orders.length === 0 && (
                <tr>
                  <td colSpan={6}>No orders received today yet.</td>
                </tr>
              )}

              {!data && (
                <tr>
                  <td colSpan={6}>Loading today's orders…</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
