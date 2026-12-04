"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getCurrentProfile } from "@/lib/auth";
import { formatBDT } from "@/lib/cart";
import type { Order } from "@/lib/orders";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import { waLink } from "@/lib/whatsapp";
import WhatsAppIcon from "@/components/WhatsAppIcon";

export default function MyOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [shopWhatsApp, setShopWhatsApp] = useState(DEFAULT_SETTINGS.whatsapp_number);

  useEffect(() => {
    (async () => {
      const profile = await getCurrentProfile();
      if (!profile) { router.replace("/login?next=/my-orders"); return; }
      const supabase = createClient();
      if (!supabase) { setError("This service is temporarily unavailable. Please try again later."); setLoading(false); return; }
      const { data: settingData } = await supabase.from("site_settings").select("whatsapp_number").eq("id", 1).single();
      if (settingData?.whatsapp_number) setShopWhatsApp(settingData.whatsapp_number);
      const { data, error: err } = await supabase
        .from("orders")
        .select("*, order_items(*)")
        .eq("user_id", profile.id)
        .order("created_at", { ascending: false });
      if (err) setError(err.message);
      else setOrders((data || []) as Order[]);
      setLoading(false);
    })();
  }, [router]);

  return (
    <main className="min-h-screen bg-[#F4F7FB] px-5 py-10 text-[#101827]">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="text-xs font-bold uppercase tracking-widest text-[#2388FF]">← Cycle 365</Link>
        <h1 className="mt-3 text-4xl font-black">My Orders</h1>
        {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
        {loading ? <p className="mt-6 text-sm text-slate-500">Loading...</p> : orders.length === 0 ? (
          <div className="mt-6 rounded-3xl bg-white px-6 py-14 text-center shadow-sm">
            <h3 className="text-xl font-black">You have no orders yet</h3>
            <Link href="/#bikes" className="mt-5 inline-block rounded-full bg-[#101827] px-6 py-3 text-sm font-bold text-white">Browse Bikes</Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {orders.map((o) => (
              <div key={o.id} className="rounded-3xl bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-black tracking-wide">{o.order_no || `Order #${o.id}`}</p>
                    <p className="text-xs text-slate-400">{o.created_at ? new Date(o.created_at).toLocaleString("en-GB") : ""}</p>
                  </div>
                  <span className="rounded-full bg-[#101827] px-4 py-1.5 text-xs font-bold text-white">{o.status}</span>
                </div>
                <div className="mt-3 space-y-1 text-sm text-slate-600">
                  {(o.order_items || []).map((it, idx) => (
                    <p key={it.id ?? idx}>{it.bike_name} × {it.qty} — {formatBDT(Number(it.price) * it.qty)}</p>
                  ))}
                </div>
                <p className="mt-3 border-t border-slate-100 pt-3 font-black">Total: {formatBDT(Number(o.total))}</p>
                <a
                  href={waLink(shopWhatsApp, [
                    "Hello Cycle 365! I would like to confirm my pre-order.",
                    `Order number: ${o.order_no || `Order #${o.id}`}`,
                    ...((o.order_items || []).map((it) => `• ${it.bike_name} × ${it.qty}`)),
                    `Total: ${formatBDT(Number(o.total))}`,
                    "Please confirm my order. Thank you!",
                  ].join("\n"))}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-green-700"
                >
                  <WhatsAppIcon className="h-4 w-4" /> Confirm on WhatsApp
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
