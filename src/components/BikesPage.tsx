"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { getCurrentProfile, type BikeRow } from "@/lib/auth";
import BikeList from "@/components/BikeList";

type Props = {
  /** "admin" = all bikes, "seller" = only own bikes */
  mode: "admin" | "seller";
};

export default function BikesPage({ mode }: Props) {
  const [bikes, setBikes] = useState<BikeRow[]>([]);
  const [sellerNames, setSellerNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const basePath = mode === "admin" ? "/admin/bikes" : "/seller/bikes";

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      if (!supabase) { setError("Supabase is not configured yet. Please check .env.local."); setLoading(false); return; }
      let query = supabase.from("bikes").select("*").order("created_at", { ascending: false });
      if (mode === "seller") {
        const profile = await getCurrentProfile();
        if (profile) query = query.eq("seller_id", profile.id);
      }
      const { data, error: err } = await query;
      if (err) setError(err.message);
      else setBikes((data || []) as BikeRow[]);
      if (mode === "admin") {
        const { data: profiles } = await supabase.from("profiles").select("id,name,email");
        if (profiles) {
          const map: Record<string, string> = {};
          for (const p of profiles) map[p.id] = p.name || p.email || "Seller";
          setSellerNames(map);
        }
      }
      setLoading(false);
    })();
  }, [mode]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black">{mode === "admin" ? "All Bikes" : "My Bikes"}</h1>
          <p className="mt-1 text-sm text-slate-500">{bikes.length} bikes · counts by type are shown in the filters above</p>
        </div>
        <Link href={`${basePath}/new`} className="rounded-full bg-[#2388FF] px-6 py-3 text-sm font-bold text-white hover:bg-blue-700">+ Add Bike</Link>
      </div>
      {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
      {loading ? <p className="text-sm text-slate-500">Loading...</p> : (
        <BikeList
          bikes={bikes}
          basePath={basePath}
          showSeller={mode === "admin"}
          sellerNames={sellerNames}
          onDeleted={(id) => setBikes((prev) => prev.filter((b) => b.id !== id))}
          onToggled={(id, isActive) => setBikes((prev) => prev.map((b) => (b.id === id ? { ...b, is_active: isActive } : b)))}
        />
      )}
    </div>
  );
}
