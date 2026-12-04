"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { getCurrentProfile } from "@/lib/auth";
export default function SellerDashboard() {
  const [count, setCount] = useState<number | null>(null);
  const [hidden, setHidden] = useState(0);
  useEffect(() => {
    (async () => {
      const supabase = createClient(); if (!supabase) return;
      const profile = await getCurrentProfile(); if (!profile) return;
      const { data } = await supabase.from("bikes").select("is_active").eq("seller_id", profile.id);
      setCount((data || []).length);
      setHidden((data || []).filter((b) => b.is_active === false).length);
    })();
  }, []);
  return (
    <div>
      <h1 className="text-3xl font-black">Seller Dashboard</h1>
      <p className="mt-1 text-sm text-slate-500">Manage all of your bikes from here</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link href="/seller/bikes" className="rounded-3xl bg-white p-6 shadow-sm"><p className="text-xs font-bold uppercase tracking-wider text-slate-500">My Bikes</p><p className="mt-2 text-4xl font-black">{count ?? "..."}</p></Link>
        <Link href="/seller/bikes" className="rounded-3xl bg-white p-6 shadow-sm"><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Hidden Bikes</p><p className="mt-2 text-4xl font-black">{hidden}</p></Link>
      </div>
      <Link href="/seller/bikes/new" className="mt-6 inline-block rounded-full bg-[#2388FF] px-7 py-3.5 text-sm font-bold text-white">+ Add New Bike</Link>
    </div>
  );
}
