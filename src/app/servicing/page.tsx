"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import { formatBDT, useCart } from "@/lib/cart";
import { waLink } from "@/lib/whatsapp";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import {
  INDIVIDUAL_SERVICES,
  OFFER_ACTIVE,
  SERVICE_PACKAGES,
  activePrice,
  type ServicePackage,
} from "@/lib/services";

function CheckIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function bookingMessage(pkg: ServicePackage): string {
  return `Hello Cycle 365, I want to book ${pkg.name} (${formatBDT(pkg.regularPrice)}) for my bike. Please confirm a time.`;
}

export default function ServicingPage() {
  const cart = useCart();
  const [shopWhatsApp, setShopWhatsApp] = useState(DEFAULT_SETTINGS.whatsapp_number);
  const [contactPhone, setContactPhone] = useState(DEFAULT_SETTINGS.contact_phone);
  const [contactAddress, setContactAddress] = useState(DEFAULT_SETTINGS.contact_address);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      if (!supabase) return;
      const { data } = await supabase
        .from("site_settings")
        .select("whatsapp_number, contact_phone, contact_address")
        .eq("id", 1)
        .single();
      if (data?.whatsapp_number) setShopWhatsApp(data.whatsapp_number);
      if (data?.contact_phone) setContactPhone(data.contact_phone);
      if (data?.contact_address) setContactAddress(data.contact_address);
    })();
  }, []);

  return (
    <main className="min-h-screen bg-white text-[#0A0F1A]">
      {/* Top bar */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3.5 lg:px-10">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <img
              src="/images/Cycle%20365%20Logo.png"
              alt="Cycle 365 logo"
              className="h-11 w-11 object-contain sm:h-12 sm:w-12"
            />
            <div>
              <span className="block text-lg font-black tracking-[0.1em] sm:text-xl">
                CYCLE 365
              </span>
              <span className="hidden text-[9px] font-semibold tracking-[0.18em] text-slate-500 sm:block">
                RIDE EVERY DAY. EXPLORE EVERY PATH.
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
            <Link href="/" className="text-[13px] font-bold uppercase tracking-wider transition hover:text-[#2388FF]">
              Home
            </Link>
            <Link href="/#bikes" className="text-[13px] font-bold uppercase tracking-wider transition hover:text-[#2388FF]">
              Bikes
            </Link>
            <span className="text-[13px] font-bold uppercase tracking-wider text-[#2388FF]" aria-current="page">
              Servicing
            </span>
            <Link href="/#contact" className="text-[13px] font-bold uppercase tracking-wider transition hover:text-[#2388FF]">
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/cart"
              className="relative inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2.5 text-sm font-bold transition hover:border-[#0A0F1A]"
              aria-label="Cart"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4.5 w-4.5"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></svg> <span className="hidden sm:inline">Cart</span>
              {cart.count > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#2388FF] px-1 text-[10px] font-black text-white">
                  {cart.count}
                </span>
              )}
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center rounded-full bg-[#0A0F1A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#2388FF]"
            >
              Login
            </Link>
          </div>
        </div>
      </header>

      {/* Header band */}
      <section className="relative overflow-hidden bg-[#0A0F1A] text-white">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full bg-[#2388FF]/15 blur-3xl" />
        <div className="relative mx-auto max-w-[1440px] px-5 py-16 sm:px-10 sm:py-20">
          <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.28em] text-blue-300">
            <span className="h-[2px] w-10 bg-[#2388FF]" />
            Workshop Services
          </p>
          <h1 className="mt-5 text-5xl font-black uppercase leading-[1.02] tracking-tight sm:text-6xl">
            Bike Servicing
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
            From a basic wash and lube to a full master service, our workshop keeps your bike
            running smooth, safe and fast. Choose a package below or book any single service —
            visit us at {contactAddress}, or book your slot on WhatsApp.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href={waLink(shopWhatsApp, "Hello Cycle 365, I want to book a bike service. Please confirm a time.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-green-600 px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-green-700"
            >
              <WhatsAppIcon className="h-4 w-4" /> Book on WhatsApp
            </a>
            <a
              href={`tel:${contactPhone.replace(/[^0-9+]/g, "")}`}
              className="text-lg font-black tracking-tight text-white transition hover:text-[#2388FF]"
            >
              {contactPhone}
            </a>
          </div>
        </div>
      </section>

      {/* Service packages */}
      <section className="bg-[#F4F6F8]">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 sm:py-24">
          <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.28em] text-[#2388FF]">
            <span className="h-[2px] w-10 bg-[#2388FF]" />
            Service Packages
          </p>
          <h2 className="mt-4 text-4xl font-black uppercase leading-[1.05] tracking-tight sm:text-5xl">
            Pick Your Package
          </h2>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {SERVICE_PACKAGES.map((pkg) => {
              const dark = !!pkg.popular;
              return (
                <article
                  key={pkg.name}
                  className={`relative flex flex-col rounded-[28px] p-8 ${
                    dark
                      ? "bg-[#0A0F1A] text-white shadow-[0_24px_50px_-20px_rgba(10,15,26,0.5)]"
                      : "bg-white ring-1 ring-slate-200/70"
                  }`}
                >
                  {pkg.popular && (
                    <span className="absolute -top-3.5 left-8 rounded-full bg-[#2388FF] px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-white">
                      Most Popular
                    </span>
                  )}
                  <h3 className="text-xl font-black uppercase leading-snug tracking-tight">
                    {pkg.name}
                  </h3>

                  <div className="mt-6 flex items-end gap-3">
                    <p className="text-5xl font-black tracking-tight">
                      {formatBDT(activePrice(pkg))}
                    </p>
                    {OFFER_ACTIVE && (
                      <p className={`pb-1.5 text-lg font-bold line-through ${dark ? "text-slate-400" : "text-slate-400"}`}>
                        {formatBDT(pkg.regularPrice)}
                      </p>
                    )}
                  </div>
                  <p className={`mt-2 text-xs font-bold uppercase tracking-[0.18em] ${dark ? "text-slate-400" : "text-slate-500"}`}>
                    Full package · One visit
                  </p>

                  <ul className={`mt-7 flex-1 space-y-3 border-t pt-7 text-[15px] leading-6 ${dark ? "border-white/10" : "border-slate-100"}`}>
                    {pkg.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <CheckIcon className={`mt-0.5 h-5 w-5 shrink-0 ${dark ? "text-[#2388FF]" : "text-green-600"}`} />
                        <span className={dark ? "text-slate-200" : "text-slate-600"}>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <a
                    href={waLink(shopWhatsApp, bookingMessage(pkg))}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-green-600 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-green-700"
                  >
                    <WhatsAppIcon className="h-4 w-4" /> Book This Package
                  </a>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Individual services */}
      <section className="bg-white">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 sm:py-24">
          <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.28em] text-[#2388FF]">
            <span className="h-[2px] w-10 bg-[#2388FF]" />
            Price List
          </p>
          <h2 className="mt-4 text-4xl font-black uppercase leading-[1.05] tracking-tight sm:text-5xl">
            Individual Services
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-500 sm:text-lg">
            Only need one job done? Every workshop service is also available on its own —
            no package required.
          </p>

          <div className="mt-12 grid gap-x-14 md:grid-cols-2">
            {INDIVIDUAL_SERVICES.map((service) => (
              <div
                key={service.name}
                className="flex items-baseline justify-between gap-6 border-b border-slate-100 py-4"
              >
                <div>
                  <p className="text-[15px] font-bold">{service.name}</p>
                  {service.note && (
                    <p className="mt-0.5 text-xs font-medium text-slate-400">{service.note}</p>
                  )}
                </div>
                <p className="shrink-0 text-base font-black tracking-tight">
                  {formatBDT(service.price)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="bg-black text-white">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start gap-8 px-5 py-16 sm:px-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-3xl font-black uppercase leading-tight tracking-tight sm:text-4xl">
              Not sure what your bike needs?
            </h2>
            <p className="mt-3 max-w-xl text-base leading-7 text-slate-400">
              Send us a message and tell us what your bike is doing — noise, shifting trouble,
              soft brakes — and our workshop team will recommend the right service.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href={waLink(shopWhatsApp, "Hello Cycle 365, I need advice about servicing my bike.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-green-600 px-8 py-4 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-green-700"
            >
              <WhatsAppIcon className="h-4 w-4" /> Ask on WhatsApp
            </a>
            <a
              href={`tel:${contactPhone.replace(/[^0-9+]/g, "")}`}
              className="text-lg font-black tracking-tight text-white transition hover:text-[#2388FF]"
            >
              {contactPhone}
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black text-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-6 text-sm text-slate-400 sm:px-10 md:flex-row md:items-center md:justify-between">
          <p>{DEFAULT_SETTINGS.footer_text}</p>
          <nav className="flex flex-wrap gap-5 font-semibold" aria-label="Footer">
            <Link href="/" className="transition hover:text-[#2388FF]">Home</Link>
            <Link href="/#bikes" className="transition hover:text-[#2388FF]">Bikes</Link>
            <Link href="/servicing" className="transition hover:text-[#2388FF]">Servicing</Link>
            <Link href="/#contact" className="transition hover:text-[#2388FF]">Contact</Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}
