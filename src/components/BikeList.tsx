"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { BikeRow } from "@/lib/auth";

type Props = {
  bikes: BikeRow[];
  basePath: string;
  onDeleted: (id: number) => void;
  onToggled?: (id: number, isActive: boolean) => void;
  showSeller?: boolean;
  sellerNames?: Record<string, string>;
};

const TYPES = ["All", "Road Bike", "Gravel Bike", "TT Bike", "MTB"];

export default function BikeList({ bikes, basePath, onDeleted, onToggled, showSeller, sellerNames }: Props) {
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of bikes) counts[b.type] = (counts[b.type] || 0) + 1;
    return counts;
  }, [bikes]);

  const filtered = useMemo(() => {
    const term = search.toLowerCase().trim();
    return bikes.filter(
      (b) =>
        (typeFilter === "All" || b.type === typeFilter) &&
        (term === "" || b.name.toLowerCase().includes(term) || b.brand.toLowerCase().includes(term))
    );
  }, [bikes, search, typeFilter]);

  async function handleDelete(bike: BikeRow) {
    if (!window.confirm(`Are you sure you want to delete "${bike.name}"?`)) return;
    const supabase = createClient();
    if (!supabase) return;
    setDeletingId(bike.id);
    const { error } = await supabase.from("bikes").delete().eq("id", bike.id);
    setDeletingId(null);
    if (error) { window.alert(`Could not delete this bike: ${error.message}`); return; }
    onDeleted(bike.id);
  }

  async function handleToggle(bike: BikeRow) {
    const next = !(bike.is_active ?? true);
    const supabase = createClient();
    if (!supabase) return;
    const { error } = await supabase.from("bikes").update({ is_active: next }).eq("id", bike.id);
    if (error) { window.alert(`Could not update this bike: ${error.message}`); return; }
    onToggled?.(bike.id, next);
  }

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search bike / brand..." className="w-full rounded-full border border-slate-300 bg-white px-5 py-3 text-sm outline-none focus:border-[#2388FF] sm:max-w-xs" />
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button key={t} type="button" onClick={() => setTypeFilter(t)} className={`rounded-full px-4 py-2 text-xs font-bold ${typeFilter === t ? "bg-[#101827] text-white" : "border border-slate-300 bg-white"}`}>
              {t}{t !== "All" && typeCounts[t] ? ` (${typeCounts[t]})` : ""}
            </button>
          ))}
        </div>
        <p className="text-sm text-slate-500">{filtered.length} bike</p>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white px-6 py-14 text-center">
          <h3 className="text-xl font-black">No bikes found</h3>
          <p className="mt-2 text-sm text-slate-500">Try adjusting your search or filters, or add a new bike.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((bike) => {
            const active = bike.is_active ?? true;
            return (
              <article key={bike.id} className={`overflow-hidden rounded-2xl border bg-white ${active ? "border-slate-200" : "border-amber-300 opacity-80"}`}>
                <div className="relative flex h-48 items-center justify-center bg-[#F4F7FB] p-4">
                  {bike.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={bike.image} alt={bike.name} className="h-full w-full object-contain" />
                  ) : (
                    <p className="text-3xl font-black tracking-widest text-slate-300">C365</p>
                  )}
                  {!active && <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-3 py-1 text-[10px] font-black uppercase">Hidden</span>}
                </div>
                <div className="p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#2388FF]">{bike.brand} · {bike.type}</p>
                  <h3 className="mt-1.5 font-bold leading-snug">{bike.name}</h3>
                  <p className="mt-1 text-sm font-black">{bike.price != null ? `৳${Number(bike.price).toLocaleString("en-BD")}` : "Price on Request"}</p>
                  {showSeller && <p className="mt-1 text-xs text-slate-500">Sold by: {bike.seller_id ? sellerNames?.[bike.seller_id] || "Seller" : "Cycle 365"}</p>}
                  <div className="mt-4 flex gap-2">
                    <Link href={`${basePath}/${bike.id}/edit`} className="flex-1 rounded-full bg-[#101827] px-4 py-2.5 text-center text-xs font-bold text-white hover:bg-[#2388FF]">Edit</Link>
                    <button type="button" onClick={() => handleToggle(bike)} className="flex-1 rounded-full border border-slate-300 px-4 py-2.5 text-xs font-bold hover:bg-slate-50">{active ? "Hide" : "Show"}</button>
                    <button type="button" onClick={() => handleDelete(bike)} disabled={deletingId === bike.id} className="flex-1 rounded-full border border-red-200 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-60">{deletingId === bike.id ? "..." : "Delete"}</button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
