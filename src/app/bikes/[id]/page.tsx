"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { products, type Product } from "@/lib/products";
import { createClient } from "@/lib/supabase/client";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import { useCart } from "@/lib/cart";

function BikeDetail() {
  const params = useParams();
  const id = Number(params?.id);
  const cart = useCart();

  const [bike, setBike] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [whatsapp, setWhatsapp] = useState(DEFAULT_SETTINGS.whatsapp_number);

  useEffect(() => {
    (async () => {
      if (!Number.isFinite(id)) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const fallback = products.find((p) => p.id === id) ?? null;
      let found: Product | null = null;

      const supabase = createClient();
      if (supabase) {
        const [{ data }, { data: settingData }] = await Promise.all([
          supabase.from("bikes").select("*").eq("id", id).single(),
          supabase.from("site_settings").select("whatsapp_number").eq("id", 1).single(),
        ]);
        if (settingData?.whatsapp_number) setWhatsapp(settingData.whatsapp_number);
        if (data) {
          found = {
            id: data.id,
            name: data.name,
            brand: data.brand,
            type: data.type as Product["type"],
            price: data.price != null ? Number(data.price) : undefined,
            modelYear: data.model_year ?? undefined,
            image: data.image ?? undefined,
            delivery: data.delivery || "15–25 working days",
            postUrl: data.post_url ?? undefined,
          };
        }
      }

      const result = found ?? fallback;
      if (result) setBike(result);
      else setNotFound(true);
      setLoading(false);
    })();
  }, [id]);

  function handleAddToCart() {
    if (!bike?.price) return;
    cart.addItem(
      { bikeId: bike.id, name: bike.name, brand: bike.brand, price: bike.price, image: bike.image },
      qty
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white">
        <p className="text-sm font-semibold text-slate-500">Loading bike details...</p>
      </main>
    );
  }

  if (notFound || !bike) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-5 py-16">
        <div className="w-full max-w-md text-center">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#2388FF]">Cycle 365</p>
          <h1 className="mt-4 text-3xl font-black tracking-tight">Bike not found</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            The bike you are looking for is no longer available. Please browse the full collection to find your next ride.
          </p>
          <Link
            href="/#bikes"
            className="mt-7 inline-block rounded-full bg-[#0A0F1A] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#2388FF]"
          >
            Browse Bikes
          </Link>
        </div>
      </main>
    );
  }

  const specLine = bike.modelYear
    ? `${bike.type} | ${bike.modelYear} | ${bike.delivery}`
    : `${bike.type} | Pre-order`;
  const askMessage = encodeURIComponent(
    `Hello Cycle 365! I would like to know more about the ${bike.name}. Please confirm the latest price and availability.`
  );

  return (
    <main className="min-h-screen bg-white text-[#0A0F1A]">
      <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-10 sm:py-14">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <Link href="/" className="font-semibold transition hover:text-[#2388FF]">Home</Link>
          <span aria-hidden="true" className="text-slate-300">/</span>
          <Link href="/#bikes" className="font-semibold transition hover:text-[#2388FF]">Bikes</Link>
          <span aria-hidden="true" className="text-slate-300">/</span>
          <span className="font-semibold text-[#0A0F1A]">{bike.name}</span>
        </nav>

        <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Image */}
          <div className="relative flex h-80 items-center justify-center overflow-hidden rounded-[28px] bg-[#F4F6F8] p-8 ring-1 ring-slate-100 sm:h-[520px]">
            <span className="absolute left-5 top-5 z-10 rounded-full bg-[#0A0F1A] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
              Pre-order
            </span>
            {bike.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={bike.image} alt={bike.name} className="h-full w-full object-contain" />
            ) : (
              <div className="text-center">
                <p className="text-5xl font-black tracking-widest">C365</p>
                <p className="mt-3 text-xs text-slate-400">Product image coming soon</p>
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#2388FF]">{bike.brand}</p>
            <h1 className="mt-3 text-4xl font-black uppercase leading-[1.05] tracking-tight sm:text-[44px]">{bike.name}</h1>
            <p className="mt-3 text-sm text-slate-500">{specLine}</p>

            <p className="mt-6 text-4xl font-black tracking-tight">
              {bike.price ? `৳${bike.price.toLocaleString("en-BD")}` : "Price on Request"}
            </p>

            <p className="mt-6 text-[15px] leading-7 text-slate-600">
              The {bike.name} is a {bike.type.toLowerCase()} from {bike.brand}, chosen for riders in
              Bangladesh who want proven performance and a clean, race-ready design. Each bike is
              sourced to order, carefully checked before handover, and supported by our team from
              pre-order to delivery.
            </p>

            <div className="mt-8 border-y border-slate-200 py-6">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Specifications</p>
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                <div>
                  <dt className="font-semibold uppercase tracking-wider text-slate-400">Brand</dt>
                  <dd className="mt-1 font-bold">{bike.brand}</dd>
                </div>
                <div>
                  <dt className="font-semibold uppercase tracking-wider text-slate-400">Category</dt>
                  <dd className="mt-1 font-bold">{bike.type}</dd>
                </div>
                <div>
                  <dt className="font-semibold uppercase tracking-wider text-slate-400">Model Year</dt>
                  <dd className="mt-1 font-bold">{bike.modelYear ?? "Current"}</dd>
                </div>
                <div>
                  <dt className="font-semibold uppercase tracking-wider text-slate-400">Availability</dt>
                  <dd className="mt-1 font-bold">Pre-Order</dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-4 text-center">
              {[
                ["15–25 Days", "Pre-Order Delivery"],
                ["Checked", "Quality Inspected"],
                ["Nationwide", "Delivery in Bangladesh"],
              ].map(([big, small]) => (
                <div key={small} className="rounded-2xl bg-[#F4F6F8] px-3 py-4">
                  <p className="text-sm font-black uppercase tracking-tight">{big}</p>
                  <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{small}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl bg-[#F7F8FA] px-5 py-4 text-sm leading-6 text-slate-600">
              <p><span className="font-bold text-[#0A0F1A]">Estimated delivery:</span> {bike.delivery}</p>
              <p><span className="font-bold text-[#0A0F1A]">Consultation:</span> Free pre-order consultation</p>
              <p><span className="font-bold text-[#0A0F1A]">Checkout:</span> Secure checkout</p>
            </div>

            {bike.price ? (
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <div className="flex items-center justify-between rounded-full border border-slate-200 sm:w-36">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="flex h-12 w-11 items-center justify-center text-lg font-bold transition hover:text-[#2388FF]"
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-sm font-black">{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => Math.min(9, q + 1))}
                    className="flex h-12 w-11 items-center justify-center text-lg font-bold transition hover:text-[#2388FF]"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  aria-live="polite"
                  className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold text-white transition ${
                    added ? "bg-green-600" : "bg-[#0A0F1A] hover:bg-[#2388FF]"
                  }`}
                >
                  {added ? "✓ Added to Cart" : "Add to Cart"}
                </button>
              </div>
            ) : (
              <p className="mt-7 rounded-2xl bg-slate-50 px-5 py-4 text-sm font-medium leading-6 text-slate-500">
                Price on request — please pre-order or contact us and our team will confirm the latest price for you.
              </p>
            )}

            <Link
              href={`/preorder?bike=${encodeURIComponent(bike.name)}&id=${bike.id}`}
              className={`mt-3 flex h-12 w-full items-center justify-center rounded-full px-6 text-sm font-bold transition ${
                bike.price
                  ? "bg-[#2388FF] text-white hover:bg-blue-600"
                  : "bg-[#0A0F1A] text-white hover:bg-[#2388FF]"
              }`}
            >
              Pre-order Now
            </Link>

            <div className="mt-6 flex flex-col gap-2 text-sm">
              <a
                href={`https://wa.me/${whatsapp}?text=${askMessage}`}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-slate-600 underline-offset-4 transition hover:text-[#2388FF] hover:underline"
              >
                Ask about this bike on WhatsApp →
              </a>
              {bike.postUrl && (
                <a
                  href={bike.postUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-slate-600 underline-offset-4 transition hover:text-[#2388FF] hover:underline"
                >
                  View Original Post →
                </a>
              )}
            </div>

            <Link href="/#bikes" className="mt-10 inline-block text-xs font-bold uppercase tracking-widest text-slate-400 transition hover:text-[#2388FF]">
              ← Back to the Collection
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function BikeDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-white">
          <p className="text-sm font-semibold text-slate-500">Loading bike details...</p>
        </main>
      }
    >
      <BikeDetail />
    </Suspense>
  );
}
