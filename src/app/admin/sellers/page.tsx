"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/auth";

type SellerRow = Profile & { bikeCount: number };

export default function AdminSellers() {
  const [sellers, setSellers] = useState<SellerRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      if (!supabase) { setLoading(false); return; }
      const [{ data: profiles }, { data: bikes }] = await Promise.all([
        supabase.from("profiles").select("*").eq("role", "SELLER"),
        supabase.from("bikes").select("seller_id"),
      ]);
      const counts: Record<string, number> = {};
      for (const b of bikes || []) if (b.seller_id) counts[b.seller_id] = (counts[b.seller_id] || 0) + 1;
      setSellers(((profiles || []) as Profile[]).map((p) => ({ ...p, bikeCount: counts[p.id] || 0 })));
      setLoading(false);
    })();
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-black">Sellers</h1>
      <p className="mt-1 text-sm text-slate-500">A list of all sellers and how many bikes each seller has listed. To create a new seller, go to Users & Roles and set a user’s role to SELLER (Super Admin only).</p>
      {loading ? <p className="mt-6 text-sm text-slate-500">Loading...</p> : sellers.length === 0 ? (
        <div className="mt-6 rounded-3xl bg-white px-6 py-14 text-center shadow-sm"><h3 className="text-xl font-black">No sellers yet</h3></div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sellers.map((s) => (
            <div key={s.id} className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="font-black">{s.name || "—"}</p>
              <p className="mt-1 truncate text-sm text-slate-500">{s.email}</p>
              <p className="mt-3 text-3xl font-black">{s.bikeCount} <span className="text-sm font-bold text-slate-500">bikes</span></p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
