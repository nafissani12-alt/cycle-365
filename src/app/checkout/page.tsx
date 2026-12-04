"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatBDT, useCart } from "@/lib/cart";
import { createClient } from "@/lib/supabase/client";
import { getCurrentProfile, type Profile } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import { waLink } from "@/lib/whatsapp";
import WhatsAppIcon from "@/components/WhatsAppIcon";

type PlacedItem = { name: string; qty: number; price: number };

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, clear, ready } = useCart();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [checking, setChecking] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Dhaka");
  const [note, setNote] = useState("");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [placedNo, setPlacedNo] = useState("");
  const [placedItems, setPlacedItems] = useState<PlacedItem[]>([]);
  const [placedTotal, setPlacedTotal] = useState(0);
  const [placedName, setPlacedName] = useState("");
  const [shopWhatsApp, setShopWhatsApp] = useState(DEFAULT_SETTINGS.whatsapp_number);

  useEffect(() => {
    (async () => {
      const p = await getCurrentProfile();
      if (!p) {
        router.replace("/login?next=/checkout");
        return;
      }
      setProfile(p);
      if (p.name) setName(p.name);
      const supabase = createClient();
      if (supabase) {
        const { data } = await supabase.from("site_settings").select("whatsapp_number").eq("id", 1).single();
        if (data?.whatsapp_number) setShopWhatsApp(data.whatsapp_number);
      }
      setChecking(false);
    })();
  }, [router]);

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!profile) return;
    if (!name.trim() || !phone.trim() || !address.trim() || !city.trim()) {
      setError("Please provide your name, phone number, address and city.");
      return;
    }
    if (items.length === 0) { setError("Your cart is empty. Please add a bike first."); return; }
    const supabase = createClient();
    if (!supabase) { setError("Online ordering is temporarily unavailable. Please contact us and we will take your order by phone."); return; }
    setPlacing(true);
    const { data: order, error: oErr } = await supabase
      .from("orders")
      .insert({
        user_id: profile.id,
        customer_name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        note: note.trim() || null,
        total,
        status: "NEW",
      })
      .select("*")
      .single();
    if (oErr || !order) {
      setPlacing(false);
      setError("We could not place your order. Please try again, or contact us and we will take your order by phone.");
      return;
    }
    // Fallback order number if the DB trigger did not set it
    let orderNo: string = order.order_no || "";
    if (!orderNo) {
      orderNo = `C365-${String(order.id).padStart(4, "0")}`;
      await supabase.from("orders").update({ order_no: orderNo }).eq("id", order.id);
    }
    const { error: iErr } = await supabase.from("order_items").insert(
      items.map((i) => ({
        order_id: order.id,
        bike_id: Number.isFinite(i.bikeId) ? i.bikeId : null,
        bike_name: i.name,
        price: i.price,
        qty: i.qty,
      }))
    );
    setPlacing(false);
    if (iErr) { setError(`Your order (${orderNo}) was placed, but its items could not be saved: ${iErr.message}`); return; }
    // Snapshot the cart BEFORE clearing it, so the WhatsApp message is complete
    setPlacedItems(items.map((i) => ({ name: i.name, qty: i.qty, price: i.price })));
    setPlacedTotal(total);
    setPlacedName(name.trim());
    clear();
    setPlacedNo(orderNo);
  }

  const inputCls = "w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-[#2388FF]";

  if (checking) {
    return <main className="flex min-h-screen items-center justify-center bg-[#F4F7FB]"><p className="text-sm font-semibold text-slate-500">Loading...</p></main>;
  }

  if (placedNo) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F7FB] px-5 py-12">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-3xl font-black text-green-600">✓</div>
          <h1 className="mt-4 text-3xl font-black">Order placed successfully!</h1>
          <p className="mt-3 text-sm text-slate-600">Your order number:</p>
          <p className="mt-1 text-3xl font-black tracking-wider text-[#2388FF]">{placedNo}</p>
          <p className="mt-3 text-sm leading-6 text-slate-500">This is a pre-order booking. Our team will call you to confirm the advance or payment details.</p>
          <p className="mt-4 text-sm leading-6 text-slate-600">Tap the button to confirm your pre-order on WhatsApp. Our team will verify availability and delivery time.</p>
          <a
            href={waLink(shopWhatsApp, [
              "Hello Cycle 365! I just placed a pre-order on your website.",
              `Order number: ${placedNo}`,
              `Name: ${placedName}`,
              "Items:",
              ...placedItems.map((i) => `• ${i.name} × ${i.qty}`),
              `Total: ${formatBDT(placedTotal)}`,
              "Please confirm my order. Thank you!",
            ].join("\n"))}
            target="_blank"
            rel="noreferrer"
            className="mt-4 flex items-center justify-center gap-2 rounded-full bg-green-600 py-4 text-base font-black text-white shadow-sm transition hover:bg-green-700"
          >
            <WhatsAppIcon className="h-6 w-6" /> Confirm Order on WhatsApp
          </a>
          <div className="mt-4 flex flex-col gap-2">
            <Link href="/my-orders" className="rounded-full bg-[#101827] py-3.5 text-sm font-bold text-white hover:bg-[#2388FF]">View My Orders</Link>
            <Link href="/#bikes" className="rounded-full border border-slate-300 py-3.5 text-sm font-bold">Browse More Bikes</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F4F7FB] px-5 py-10 text-[#101827]">
      <div className="mx-auto max-w-4xl">
        <Link href="/cart" className="text-xs font-bold uppercase tracking-widest text-[#2388FF]">← Back to Cart</Link>
        <h1 className="mt-3 text-4xl font-black">Checkout</h1>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          <form onSubmit={placeOrder} className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Full Name *</label>
              <input className={`${inputCls} mt-1`} value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Phone *</label>
              <input className={`${inputCls} mt-1`} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 01712-345678" />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Address *</label>
              <textarea className={`${inputCls} mt-1`} rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House, Road, Area" />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">District / City *</label>
              <input className={`${inputCls} mt-1`} value={city} onChange={(e) => setCity(e.target.value)} placeholder="Dhaka" />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Note (optional)</label>
              <textarea className={`${inputCls} mt-1`} rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Color, size, or any questions..." />
            </div>
            <div className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-900">
              <b>Payment:</b> This is a pre-order booking — no online payment is required. After you place your order, our team will call you to confirm the advance or Cash on Delivery payment.
            </div>
            {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
            <button type="submit" disabled={placing || !ready || items.length === 0} className="w-full rounded-full bg-[#2388FF] py-4 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-60">
              {placing ? "Placing order..." : `Place Order · ${formatBDT(total)}`}
            </button>
          </form>

          <aside className="h-fit rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="font-black">Order Summary</h2>
            <div className="mt-4 space-y-3">
              {items.map((i) => (
                <div key={i.bikeId} className="flex items-center gap-3">
                  {i.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={i.image} alt={i.name} className="h-12 w-14 rounded-lg bg-[#F4F7FB] object-contain p-1" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{i.name}</p>
                    <p className="text-xs text-slate-500">Qty {i.qty}</p>
                  </div>
                  <p className="text-sm font-black">{i.price ? formatBDT(i.price * i.qty) : "—"}</p>
                </div>
              ))}
              {items.length === 0 && <p className="text-sm text-slate-500">Your cart is empty.</p>}
            </div>
            <div className="mt-4 flex justify-between border-t border-slate-100 pt-3">
              <span className="font-black">Total</span><span className="text-xl font-black">{formatBDT(total)}</span>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
