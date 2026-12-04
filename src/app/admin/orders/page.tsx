"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatBDT } from "@/lib/cart";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/orders";
import { waLink } from "@/lib/whatsapp";
import WhatsAppIcon from "@/components/WhatsAppIcon";

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      if (!supabase) { setError("Supabase is not configured yet."); setLoading(false); return; }
      const { data, error: err } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .order("created_at", { ascending: false });
      if (err) setError(err.message);
      else setOrders((data || []) as Order[]);
      setLoading(false);
    })();
  }, []);

  const visible = filter === "ALL" ? orders : orders.filter((o) => o.status === filter);

  async function changeStatus(o: Order, status: OrderStatus) {
    const supabase = createClient();
    if (!supabase) return;
    const { error: err } = await supabase.from("orders").update({ status }).eq("id", o.id);
    if (err) { window.alert(err.message); return; }
    setOrders((prev) => prev.map((x) => (x.id === o.id ? { ...x, status } : x)));
  }

  async function remove(o: Order) {
    if (!window.confirm(`Delete order ${o.order_no || o.id}?`)) return;
    const supabase = createClient();
    if (!supabase) return;
    const { error: err } = await supabase.from("orders").delete().eq("id", o.id);
    if (err) { window.alert(err.message); return; }
    setOrders((prev) => prev.filter((x) => x.id !== o.id));
  }

  return (
    <div>
      <h1 className="text-3xl font-black">Orders</h1>
      <p className="mt-1 text-sm text-slate-500">All orders placed through the cart and checkout. Call the customer to confirm, then update the status.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {["ALL", ...ORDER_STATUSES].map((s) => (
          <button key={s} type="button" onClick={() => setFilter(s)} className={`rounded-full px-4 py-2 text-xs font-bold ${filter === s ? "bg-[#101827] text-white" : "border border-slate-300 bg-white"}`}>
            {s} ({s === "ALL" ? orders.length : orders.filter((o) => o.status === s).length})
          </button>
        ))}
      </div>
      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error} — please make sure supabase-setup-v2-cart.sql has been run.</p>}
      {loading ? <p className="mt-6 text-sm text-slate-500">Loading...</p> : visible.length === 0 ? (
        <div className="mt-6 rounded-3xl bg-white px-6 py-14 text-center shadow-sm"><h3 className="text-xl font-black">No orders yet</h3></div>
      ) : (
        <div className="mt-5 space-y-3">
          {visible.map((o) => (
            <div key={o.id} className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-black tracking-wide">{o.order_no || `Order #${o.id}`} <span className="ml-2 text-sm font-black text-[#2388FF]">{formatBDT(Number(o.total))}</span></p>
                  <p className="mt-1 text-sm text-slate-600">{o.customer_name} · <a href={`tel:${o.phone}`} className="font-bold text-[#2388FF]">{o.phone}</a></p>
                  <p className="mt-1 text-sm text-slate-500">{o.address}, {o.city}</p>
                  {o.note && <p className="mt-1 text-sm text-slate-500">Note: {o.note}</p>}
                  <div className="mt-2 space-y-0.5 text-sm text-slate-600">
                    {(o.order_items || []).map((it, idx) => (
                      <p key={it.id ?? idx}>• {it.bike_name} × {it.qty} — {formatBDT(Number(it.price) * it.qty)}</p>
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{o.created_at ? new Date(o.created_at).toLocaleString("en-GB") : ""}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={waLink(o.phone, `Hello ${o.customer_name}, this is Cycle 365. We received your pre-order ${o.order_no || `Order #${o.id}`} (${(o.order_items || []).length ? `${(o.order_items || []).map((it) => `${it.bike_name} × ${it.qty}`).join(", ")} · ` : ""}Total: ${formatBDT(Number(o.total))}). Estimated delivery: 15–25 working days. Please confirm so we can proceed. Thank you!`)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-xs font-bold text-white hover:bg-green-700"
                  >
                    <WhatsAppIcon className="h-4 w-4" /> WhatsApp Customer
                  </a>
                  <select value={o.status} onChange={(e) => changeStatus(o, e.target.value as OrderStatus)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold">
                    {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button type="button" onClick={() => remove(o)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
