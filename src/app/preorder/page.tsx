"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function PreorderForm() {
  const params = useSearchParams();
  const bikeName = params.get("bike") || "";
  const bikeIdRaw = params.get("id");
  const bikeId = bikeIdRaw ? Number(bikeIdRaw) : null;

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!customerName.trim() || !phone.trim()) { setError("Please provide your name and phone number."); return; }
    const supabase = createClient();
    if (!supabase) { setError("Online pre-orders are temporarily unavailable. Please contact us on WhatsApp instead."); return; }
    setSending(true);
    const { error: err } = await supabase.from("preorders").insert({
      bike_id: Number.isFinite(bikeId) ? bikeId : null,
      bike_name: bikeName || "General Inquiry",
      customer_name: customerName.trim(),
      phone: phone.trim(),
      message: message.trim() || null,
    });
    setSending(false);
    if (err) { setError(`Could not submit your pre-order: ${err.message}`); return; }
    setDone(true);
  }

  const inputCls = "w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-[#2388FF]";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F7FB] px-5 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm">
        <Link href="/" className="text-xs font-bold uppercase tracking-widest text-[#2388FF]">← Cycle 365</Link>
        <h1 className="mt-4 text-3xl font-black">Pre-order</h1>
        {bikeName && <p className="mt-2 rounded-xl bg-[#F4F7FB] px-4 py-3 text-sm font-bold">{bikeName}</p>}
        {done ? (
          <div className="mt-6 rounded-xl bg-green-50 px-4 py-4 text-sm font-medium text-green-800">
            Thank you — we have received your pre-order. Our team will call you shortly to confirm.
            <div className="mt-4"><Link href="/" className="font-bold underline">Browse More Bikes</Link></div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input className={inputCls} placeholder="Your full name *" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
            <input className={inputCls} placeholder="Phone number * (01...)" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <textarea className={inputCls} rows={3} placeholder="Message (optional) — color, size, or any questions..." value={message} onChange={(e) => setMessage(e.target.value)} />
            {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
            <button type="submit" disabled={sending} className="w-full rounded-full bg-[#101827] py-3.5 text-sm font-bold text-white hover:bg-[#2388FF] disabled:opacity-60">
              {sending ? "Submitting..." : "Confirm Pre-order"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export default function PreorderPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center"><p className="text-sm text-slate-500">Loading...</p></main>}>
      <PreorderForm />
    </Suspense>
  );
}
