"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Stats = { bikes: number; hidden: number; users: number; sellers: number; preorders: number; newPreorders: number; orders: number; newOrders: number };

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [typeCounts, setTypeCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      if (!supabase) return;
      const [bikesRes, profilesRes, preRes, ordRes] = await Promise.all([
        supabase.from("bikes").select("type,is_active"),
        supabase.from("profiles").select("role"),
        supabase.from("preorders").select("status"),
        supabase.from("orders").select("status"),
      ]);
      const bikes = bikesRes.data || [];
      const profiles = profilesRes.data || [];
      const pres = preRes.data || [];
      const ords = ordRes.data || [];
      const counts: Record<string, number> = {};
      for (const b of bikes) counts[b.type] = (counts[b.type] || 0) + 1;
      setTypeCounts(counts);
      setStats({
        bikes: bikes.length,
        hidden: bikes.filter((b) => b.is_active === false).length,
        users: profiles.length,
        sellers: profiles.filter((p) => p.role === "SELLER").length,
        preorders: pres.length,
        newPreorders: pres.filter((p) => p.status === "NEW").length,
        orders: ords.length,
        newOrders: ords.filter((o) => o.status === "NEW").length,
      });
    })();
  }, []);

  const cards = stats ? [
    ["Total Orders", stats.orders, "/admin/orders"],
    ["New Orders", stats.newOrders, "/admin/orders"],
    ["Total Bikes", stats.bikes, "/admin/bikes"],
    ["Hidden Bikes", stats.hidden, "/admin/bikes"],
    ["Total Pre-orders", stats.preorders, "/admin/preorders"],
    ["New Pre-orders", stats.newPreorders, "/admin/preorders"],
    ["Total Sellers", stats.sellers, "/admin/sellers"],
    ["Total Users", stats.users, "/admin/users"],
  ] as const : [];

  return (
    <div>
      <h1 className="text-3xl font-black">Dashboard</h1>
      <p className="mt-1 text-sm text-slate-500">Cycle 365 — an overview of your store</p>
      {!stats ? <p className="mt-6 text-sm text-slate-500">Loading...</p> : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map(([label, value, href]) => (
              <Link key={label} href={href} className="rounded-3xl bg-white p-6 shadow-sm transition hover:shadow">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
                <p className="mt-2 text-4xl font-black">{value}</p>
              </Link>
            ))}
          </div>
          <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="font-black">Categories (Bike Types)</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {Object.entries(typeCounts).map(([type, count]) => (
                <span key={type} className="rounded-full bg-[#F4F7FB] px-4 py-2 text-sm font-bold">{type}: {count}</span>
              ))}
              {Object.keys(typeCounts).length === 0 && <p className="text-sm text-slate-500">No bikes yet</p>}
            </div>
            <p className="mt-3 text-xs text-slate-500">There is no separate categories table — bike type serves as the category. New types can be selected in the bike form.</p>
          </div>
        </>
      )}
    </div>
  );
}
