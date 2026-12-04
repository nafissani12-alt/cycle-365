"use client";

import Link from "next/link";
import { formatBDT, useCart } from "@/lib/cart";

export default function CartPage() {
  const { items, total, count, setQty, removeItem, clear, ready } = useCart();

  return (
    <main className="min-h-screen bg-[#F4F7FB] px-5 py-10 text-[#101827]">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="text-xs font-bold uppercase tracking-widest text-[#2388FF]">← Cycle 365</Link>
        <h1 className="mt-3 text-4xl font-black">Your Cart {count > 0 && <span className="text-[#2388FF]">({count})</span>}</h1>

        {!ready ? (
          <p className="mt-8 text-sm text-slate-500">Loading cart...</p>
        ) : items.length === 0 ? (
          <div className="mt-8 rounded-3xl bg-white px-6 py-16 text-center shadow-sm">
            <h2 className="mt-4 text-2xl font-black">Your cart is empty</h2>
            <p className="mt-2 text-sm text-slate-500">You have not added any bikes to your cart yet.</p>
            <Link href="/#bikes" className="mt-6 inline-block rounded-full bg-[#101827] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#2388FF]">Browse Bikes →</Link>
          </div>
        ) : (
          <>
            <div className="mt-6 space-y-3">
              {items.map((item) => (
                <div key={item.bikeId} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
                  <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F4F7FB] p-2">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
                    ) : (
                      <span className="text-lg font-black tracking-widest">C365</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#2388FF]">{item.brand}</p>
                    <h3 className="truncate font-bold">{item.name}</h3>
                    <p className="mt-1 text-sm font-black">{item.price ? formatBDT(item.price) : "Price on Request"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setQty(item.bikeId, item.qty - 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 text-lg font-bold hover:border-[#2388FF]">−</button>
                    <span className="w-6 text-center font-black">{item.qty}</span>
                    <button type="button" onClick={() => setQty(item.bikeId, item.qty + 1)} className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 text-lg font-bold hover:border-[#2388FF]">+</button>
                  </div>
                  <p className="w-24 text-right font-black">{item.price ? formatBDT(item.price * item.qty) : "—"}</p>
                  <button type="button" onClick={() => removeItem(item.bikeId)} className="rounded-full border border-red-200 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50">Remove</button>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between text-sm text-slate-500">
                <span>Subtotal</span><span className="font-bold text-[#101827]">{formatBDT(total)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="font-black">Total</span><span className="text-2xl font-black">{formatBDT(total)}</span>
              </div>
              <p className="mt-2 text-xs text-slate-400">Pre-order booking — our team will call you to confirm the advance or payment. No online payment is required.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/checkout" className="flex-1 rounded-full bg-[#2388FF] px-6 py-4 text-center text-sm font-bold text-white hover:bg-blue-700">Proceed to Checkout →</Link>
                <button type="button" onClick={clear} className="rounded-full border border-slate-300 px-6 py-4 text-sm font-bold hover:border-red-300 hover:text-red-600">Clear Cart</button>
                <Link href="/#bikes" className="rounded-full border border-slate-300 px-6 py-4 text-sm font-bold">Continue Shopping</Link>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
