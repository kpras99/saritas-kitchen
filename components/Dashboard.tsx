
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

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [planFilter, setPlanFilter] = useState("All");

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
    try {
      const r = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!r.ok) {
        setError("Status update failed.");
        return;
      }

      await load();
    } catch {
      setError("Could not update order status.");
    }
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

  function whatsappLink(order: Order) {
    let phone = order.phone.replace(/\D/g, "");

    // Add India's country code when a 10-digit number is stored.
    if (phone.length === 10) {
      phone = "91" + phone;
    }

    const message =
      `Hello ${order.customer_name}, regarding your Sarita's Kitchen order ${order.order_number}. Thank you for ordering with us!`;

    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  const filteredOrders = (data?.orders ?? []).filter((o) => {
    const term = search.trim().toLowerCase();

    const matchesSearch =
      !term ||
      o.customer_name.toLowerCase().includes(term) ||
      o.phone.toLowerCase().includes(term) ||
      o.order_number.toLowerCase().includes(term);

    const matchesStatus =
      statusFilter === "All" || o.status === statusFilter;

    const matchesPlan =
      planFilter === "All" || o.plan === planFilter;

    return matchesSearch && matchesStatus && matchesPlan;
  });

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

        <div style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          marginBottom: "16px"
        }}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone or order..."
            aria-label="Search orders"
            style={{
              padding: "10px",
              minWidth: "200px",
              flex: "2",
              border: "1px solid #ccc",
              borderRadius: "8px"
            }}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            style={{
              padding: "10px",
              border: "1px solid #ccc",
              borderRadius: "8px"
            }}
          >
            <option value="All">All statuses</option>
            <option value="New">New</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Delivered">Delivered</option>
          </select>

          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            aria-label="Filter by plan"
            style={{
              padding: "10px",
              border: "1px solid #ccc",
              borderRadius: "8px"
            }}
          >
            <option value="All">All plans</option>
            <option value="Trial Day">Trial Day</option>
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
          </select>
        </div>

        <p>
          Showing {filteredOrders.length} of {data?.orders.length ?? 0} orders
        </p>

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
                <th>Contact</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((o) => (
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

                  <td>
                    {o.phone.replace(/\D/g, "").length >= 10 ? (
                      <a
                        href={whatsappLink(o)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn"
                        style={{
                          background: "#128C7E",
                          color: "white",
                          textDecoration: "none",
                          padding: "8px 12px",
                          display: "inline-block",
                          borderRadius: "6px"
                        }}
                      >
                        WhatsApp
                      </a>
                    ) : (
                      <small>Invalid phone</small>
                    )}
                  </td>
                </tr>
              ))}

              {data && filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    No matching orders found.
                  </td>
                </tr>
              )}

              {!data && (
                <tr>
                  <td colSpan={7}>Loading today's orders…</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
