"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Preorder } from "@/lib/settings";
import { waLink } from "@/lib/whatsapp";
import WhatsAppIcon from "@/components/WhatsAppIcon";

const STATUSES = ["ALL", "NEW", "CONTACTED", "CONFIRMED", "CANCELLED"] as const;

export default function AdminPreorders() {
  const [items, setItems] = useState<Preorder[]>([]);
  const [filter, setFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      if (!supabase) { setError("Supabase is not configured yet."); setLoading(false); return; }
      const { data, error: err } = await supabase.from("preorders").select("*").order("created_at", { ascending: false });
      if (err) setError(err.message);
      else setItems((data || []) as Preorder[]);
      setLoading(false);
    })();
  }, []);

  const visible = filter === "ALL" ? items : items.filter((i) => i.status === filter);

  async function changeStatus(item: Preorder, status: Preorder["status"]) {
    const supabase = createClient();
    if (!supabase) return;
    const { error: err } = await supabase.from("preorders").update({ status }).eq("id", item.id);
    if (err) { window.alert(err.message); return; }
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, status } : i)));
  }

  async function remove(item: Preorder) {
    if (!window.confirm("Delete this pre-order?")) return;
    const supabase = createClient();
    if (!supabase) return;
    const { error: err } = await supabase.from("preorders").delete().eq("id", item.id);
    if (err) { window.alert(err.message); return; }
    setItems((prev) => prev.filter((i) => i.id !== item.id));
  }

  return (
    <div>
      <h1 className="text-3xl font-black">Pre-orders / Inquiries</h1>
      <p className="mt-1 text-sm text-slate-500">Pre-orders submitted through the website form. Call the customer to confirm, then update the status here.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button key={s} type="button" onClick={() => setFilter(s)} className={`rounded-full px-4 py-2 text-xs font-bold ${filter === s ? "bg-[#101827] text-white" : "border border-slate-300 bg-white"}`}>
            {s} {s !== "ALL" ? `(${items.filter((i) => i.status === s).length})` : `(${items.length})`}
          </button>
        ))}
      </div>
      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
      {loading ? <p className="mt-6 text-sm text-slate-500">Loading...</p> : visible.length === 0 ? (
        <div className="mt-6 rounded-3xl bg-white px-6 py-14 text-center shadow-sm"><h3 className="text-xl font-black">No pre-orders yet</h3></div>
      ) : (
        <div className="mt-5 space-y-3">
          {visible.map((item) => (
            <div key={item.id} className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-black">{item.bike_name}</p>
                  <p className="mt-1 text-sm text-slate-600">{item.customer_name} · <a href={`tel:${item.phone}`} className="font-bold text-[#2388FF]">{item.phone}</a></p>
                  {item.message && <p className="mt-1 text-sm text-slate-500">{item.message}</p>}
                  <p className="mt-1 text-xs text-slate-400">{item.created_at ? new Date(item.created_at).toLocaleString("en-GB") : ""}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={waLink(item.phone, `Hello ${item.customer_name}, this is Cycle 365. We received your pre-order request for ${item.bike_name}. Estimated delivery: 15–25 working days. Please confirm so we can proceed. Thank you!`)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-xs font-bold text-white hover:bg-green-700"
                  >
                    <WhatsAppIcon className="h-4 w-4" /> WhatsApp Customer
                  </a>
                  <select value={item.status} onChange={(e) => changeStatus(item, e.target.value as Preorder["status"])} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold">
                    {(["NEW", "CONTACTED", "CONFIRMED", "CANCELLED"] as const).map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button type="button" onClick={() => remove(item)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
