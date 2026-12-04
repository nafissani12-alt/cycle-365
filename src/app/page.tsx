"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { products, type Product } from "@/lib/products";
import { createClient } from "@/lib/supabase/client";
import { DEFAULT_SETTINGS, type SiteSettings } from "@/lib/settings";
import { formatBDT, useCart } from "@/lib/cart";
import { waLink } from "@/lib/whatsapp";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { OFFER_ACTIVE, SERVICE_PACKAGES, activePrice } from "@/lib/services";

const categories = [
  "All",
  "Road Bike",
  "Gravel Bike",
  "TT Bike",
  "MTB",
];

const categoryTiles: {
  type: string;
  title: string;
  description: string;
  fallbackImage: string;
}[] = [
  {
    type: "Road Bike",
    title: "Road Bikes",
    description:
      "Lightweight, aerodynamic road machines built for pure speed on the tarmac.",
    fallbackImage: "/images/t8pro.png",
  },
  {
    type: "Gravel Bike",
    title: "Gravel Bikes",
    description:
      "Versatile drop-bar bikes that handle tarmac, gravel and rough roads with ease.",
    fallbackImage: "/images/charon.png",
  },
  {
    type: "TT Bike",
    title: "TT Bikes",
    description:
      "Aero time-trial machines engineered to cut through the wind and save every second.",
    fallbackImage: "/images/ttvega.png",
  },
  {
    type: "MTB",
    title: "Mountain Bikes",
    description:
      "Trail-ready mountain bikes built for rough terrain and off-road adventures.",
    fallbackImage: "/images/charon.png",
  },
];

const whatsappMessage = encodeURIComponent(
  "Hello Cycle 365! I would like to know more about your bikes and products."
);

export default function Home() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeBrand, setActiveBrand] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [menuOpen, setMenuOpen] = useState(false);
  // Bikes + page texts come from Supabase when set up; otherwise static fallback.
  const [displayProducts, setDisplayProducts] = useState<Product[]>(products);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const phone = settings.whatsapp_number || DEFAULT_SETTINGS.whatsapp_number;
  const cart = useCart();
  const [addedId, setAddedId] = useState<number | null>(null);

  function handleAddToCart(product: Product) {
    if (!product.price) return;
    cart.addItem({ bikeId: product.id, name: product.name, brand: product.brand, price: product.price, image: product.image });
    setAddedId(product.id);
    window.setTimeout(() => setAddedId((cur) => (cur === product.id ? null : cur)), 1600);
  }

  function scrollToShop() {
    document.getElementById("bikes")?.scrollIntoView({ behavior: "smooth" });
  }

  // Shared category selection: nav links and showcase tiles filter the shop, then scroll to it.
  function selectCategory(category: string) {
    setActiveCategory(category);
    setMenuOpen(false);
    scrollToShop();
  }

  // Brand strip + footer links: filter the shop by brand, then scroll to it.
  function selectBrand(brand: string) {
    setActiveBrand(brand);
    setActiveCategory("All");
    setMenuOpen(false);
    scrollToShop();
  }

  function viewAllBikes() {
    clearFilters();
    setMenuOpen(false);
    scrollToShop();
  }

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      if (!supabase) return;
      const [{ data: bikeData }, { data: settingData }] = await Promise.all([
        supabase.from("bikes").select("*").order("created_at", { ascending: true }),
        supabase.from("site_settings").select("*").eq("id", 1).single(),
      ]);
      if (settingData) setSettings({ ...DEFAULT_SETTINGS, ...(settingData as SiteSettings) });
      if (bikeData && bikeData.length > 0) {
        const active = bikeData.filter((b) => b.is_active !== false);
        if (active.length > 0) {
          setDisplayProducts(
            active.map((b) => ({
              id: b.id,
              name: b.name,
              brand: b.brand,
              type: b.type as Product["type"],
              price: b.price != null ? Number(b.price) : undefined,
              modelYear: b.model_year ?? undefined,
              image: b.image ?? undefined,
              delivery: b.delivery || "15–25 working days",
              postUrl: b.post_url ?? undefined,
            }))
          );
        }
      }
    })();
  }, []);

  const brands = useMemo(
    () => ["All", ...Array.from(new Set(displayProducts.map((p) => p.brand))).sort()],
    [displayProducts]
  );

  const brandCount = brands.length - 1;

  const filteredProducts = useMemo(() => {
    const filtered = displayProducts.filter((product) => {
      const term = search.toLowerCase().trim();

      const matchesName =
        product.name.toLowerCase().includes(term) ||
        product.brand.toLowerCase().includes(term);

      const matchesCategory =
        activeCategory === "All" ||
        product.type === activeCategory;

      const matchesBrand =
        activeBrand === "All" || product.brand === activeBrand;

      return matchesName && matchesCategory && matchesBrand;
    });

    const sorted = [...filtered];
    if (sortBy === "price-asc") sorted.sort((a, b) => (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER));
    if (sortBy === "price-desc") sorted.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    if (sortBy === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [search, activeCategory, activeBrand, sortBy, displayProducts]);

  const hasActiveFilters =
    search.trim() !== "" || activeCategory !== "All" || activeBrand !== "All" || sortBy !== "featured";

  function clearFilters() {
    setSearch("");
    setActiveCategory("All");
    setActiveBrand("All");
    setSortBy("featured");
  }

  function specLine(product: Product): string {
    return product.modelYear
      ? `${product.type} | ${product.modelYear} | ${product.delivery}`
      : `${product.type} | Pre-order`;
  }

  // Hero image: a custom CMS-uploaded image wins; otherwise feature a TT/Road bike photo.
  const heroBike = useMemo(
    () =>
      displayProducts.find((p) => p.type === "TT Bike" && p.image) ??
      displayProducts.find((p) => p.type === "Road Bike" && p.image),
    [displayProducts]
  );
  const customHeroImage =
    settings.hero_image && settings.hero_image !== DEFAULT_SETTINGS.hero_image
      ? settings.hero_image
      : null;
  const heroImage =
    customHeroImage || heroBike?.image || settings.hero_image || "/images/ttvega.png";

  // Promo banner bike: the flagship Invincible Expert photo when available.
  const promoBike = useMemo(
    () =>
      displayProducts.find((p) => p.name.toLowerCase().includes("invincible expert") && p.image) ??
      displayProducts.find((p) => p.image === "/images/Sunpeed Invincible Expert.png") ??
      heroBike,
    [displayProducts, heroBike]
  );
  const promoImage = promoBike?.image || "/images/Sunpeed Invincible Expert.png";

  // Category tiles: only for types that actually have bikes, with counts from the data.
  const tiles = useMemo(
    () =>
      categoryTiles
        .map((tile) => {
          const bikesOfType = displayProducts.filter((p) => p.type === tile.type);
          return {
            ...tile,
            count: bikesOfType.length,
            image: bikesOfType.find((p) => p.image)?.image || tile.fallbackImage,
          };
        })
        .filter((tile) => tile.count > 0),
    [displayProducts]
  );

  // Featured bikes: highest-priced bikes with photos first, up to 4.
  const featuredProducts = useMemo(
    () =>
      [...displayProducts]
        .filter((p) => p.image)
        .sort((a, b) => (b.price ?? -1) - (a.price ?? -1))
        .slice(0, 4),
    [displayProducts]
  );

  function renderBikeCard(product: Product) {
    return (
      <article
        key={product.id}
        className="group flex h-full min-w-0 flex-col rounded-2xl bg-white p-4 transition duration-300 hover:shadow-[0_18px_45px_-18px_rgba(10,15,26,0.28)]"
      >
        <Link
          href={`/bikes/${product.id}`}
          className="relative flex h-60 items-center justify-center overflow-hidden rounded-xl bg-[#F7F8FA] p-5 sm:h-64"
          aria-label={`View ${product.name}`}
        >
          <span className="absolute left-3 top-3 z-10 bg-[#0A0F1A] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
            Pre-Order
          </span>

          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <div className="text-center">
              <p className="text-4xl font-black tracking-widest text-[#0A0F1A]">
                C365
              </p>
              <p className="mt-3 text-xs text-slate-400">
                Product image coming soon
              </p>
            </div>
          )}
        </Link>

        <div className="flex flex-1 flex-col px-1 pt-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
            {product.brand}
          </p>

          <Link href={`/bikes/${product.id}`} className="mt-2 block">
            <h3 className="line-clamp-2 min-h-14 text-[17px] font-bold leading-7 tracking-tight transition group-hover:text-[#2388FF]">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1.5 text-[13px] text-slate-500">
            {specLine(product)}
          </p>

          <div className="mt-auto pt-5">
            <p className="text-[22px] font-black tracking-tight">
              {product.price
                ? `৳${product.price.toLocaleString("en-BD")}`
                : "Price on Request"}
            </p>

            {product.price ? (
              <>
                <button
                  type="button"
                  onClick={() => handleAddToCart(product)}
                  aria-live="polite"
                  className={`mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-bold text-white transition ${
                    addedId === product.id
                      ? "bg-green-600"
                      : "bg-[#0A0F1A] hover:bg-[#2388FF]"
                  }`}
                >
                  {addedId === product.id ? (
                    "✓ Added to Cart"
                  ) : (
                    <>
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></svg>
                      Add to Cart
                    </>
                  )}
                </button>
                <Link
                  href={`/preorder?bike=${encodeURIComponent(product.name)}&id=${product.id}`}
                  className="mt-3 block text-center text-sm font-bold text-[#2388FF] underline-offset-4 transition hover:underline"
                >
                  Pre-Order This Bike →
                </Link>
              </>
            ) : (
              <>
                <Link
                  href={`/preorder?bike=${encodeURIComponent(product.name)}&id=${product.id}`}
                  className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0A0F1A] px-4 text-sm font-bold text-white transition hover:bg-[#2388FF]"
                >
                  Pre-Order Now
                </Link>
                <p className="mt-3 text-center text-xs font-medium leading-5 text-slate-500">
                  Price on request — pre-order and our team will confirm the latest price.
                </p>
              </>
            )}
          </div>
        </div>
      </article>
    );
  }

  const navCategories = ["Road Bike", "Gravel Bike", "TT Bike"];

  const sectionHeading = (eyebrow: string, title: string, light = false) => (
    <>
      <p className={`flex items-center gap-3 text-xs font-bold uppercase tracking-[0.28em] ${light ? "text-blue-300" : "text-[#2388FF]"}`}>
        <span className="h-[2px] w-10 bg-[#2388FF]" />
        {eyebrow}
      </p>
      <h2 className={`mt-4 text-4xl font-black uppercase leading-[1.05] tracking-tight sm:text-5xl ${light ? "text-white" : ""}`}>
        {title}
      </h2>
    </>
  );

  return (
    <main className="min-h-screen bg-white text-[#0A0F1A]">
      {/* 1. Announcement bar */}
      <div className="bg-black px-4 py-2.5 text-center text-[11px] font-bold uppercase tracking-[0.22em] text-white sm:text-xs">
        {settings.announcement_text}
      </div>

      {/* 2. Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3.5 lg:px-10">
          <a href="#home" className="flex shrink-0 items-center gap-3">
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
          </a>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
            {navCategories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => selectCategory(category)}
                className="text-[13px] font-bold uppercase tracking-wider transition hover:text-[#2388FF]"
              >
                {category.replace(" Bike", "")}
              </button>
            ))}
            <a href="#featured" className="text-[13px] font-bold uppercase tracking-wider transition hover:text-[#2388FF]">
              Featured
            </a>
            <Link href="/servicing" className="text-[13px] font-bold uppercase tracking-wider transition hover:text-[#2388FF]">
              Servicing
            </Link>
            <a href="#why" className="text-[13px] font-bold uppercase tracking-wider transition hover:text-[#2388FF]">
              Why Us
            </a>
            <a href="#about" className="text-[13px] font-bold uppercase tracking-wider transition hover:text-[#2388FF]">
              Our Story
            </a>
            <a href="#contact" className="text-[13px] font-bold uppercase tracking-wider transition hover:text-[#2388FF]">
              Contact
            </a>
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

            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-xl lg:hidden"
            >
              {menuOpen ? "×" : "☰"}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-slate-100 bg-white px-5 py-4 lg:hidden" aria-label="Mobile">
            {navCategories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => selectCategory(category)}
                className="block w-full border-b border-slate-100 py-4 text-left text-sm font-bold uppercase tracking-wider"
              >
                {category}s <span className="float-right">→</span>
              </button>
            ))}
            {[
              ["Featured", "#featured"],
              ["Servicing", "/servicing"],
              ["Why Us", "#why"],
              ["Our Story", "#about"],
              ["Contact", "#contact"],
              ["Login", "/login"],
              ["Cart", "/cart"],
              ["My Orders", "/my-orders"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="block border-b border-slate-100 py-4 text-sm font-bold uppercase tracking-wider last:border-0"
              >
                {label} <span className="float-right">→</span>
              </a>
            ))}
          </nav>
        )}
      </header>

      {/* 3. Hero */}
      <section id="home" className="relative overflow-hidden bg-[#0A0F1A] text-white">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-[#2388FF]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-52 -left-32 h-[420px] w-[420px] rounded-full bg-[#2388FF]/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-[1440px] items-center gap-14 px-5 py-20 sm:px-10 lg:grid-cols-2 lg:py-28">
          <div>
            <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.28em] text-blue-300">
              <span className="h-[2px] w-10 bg-[#2388FF]" />
              Premium Bikes — Bangladesh
            </p>

            <h1 className="mt-7 text-6xl font-black uppercase leading-[0.98] tracking-tight sm:text-7xl xl:text-[86px]">
              {settings.hero_title_line1}
              <span className="block text-[#2388FF]">{settings.hero_title_highlight}</span>
              {settings.hero_title_line2}
              <span className="block">{settings.hero_title_line3}</span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-slate-300 sm:text-lg">
              {settings.hero_subtitle}
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={viewAllBikes}
                className="rounded-full bg-[#2388FF] px-8 py-4 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-blue-600"
              >
                Shop All Bikes
              </button>
              <button
                type="button"
                onClick={() => selectCategory("Road Bike")}
                className="rounded-full border border-white/40 px-8 py-4 text-sm font-bold uppercase tracking-wider text-white transition hover:border-white hover:bg-white hover:text-[#0A0F1A]"
              >
                Explore Road Bikes
              </button>
            </div>

            <p className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/15 pt-7 text-[13px] font-bold uppercase tracking-[0.14em] text-slate-300">
              <span>{displayProducts.length}+ Models</span>
              <span className="text-[#2388FF]">•</span>
              <span>{brandCount} Global Brands</span>
              <span className="text-[#2388FF]">•</span>
              <span>Pre-Order Delivery in 15–25 Working Days</span>
            </p>
          </div>

          <div className="relative">
            <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.04] p-6 sm:p-10">
              <div className="mb-6 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-blue-300">
                  Featured Machine
                </span>
                <span className="border border-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-300">
                  C365
                </span>
              </div>

              <img
                src={heroImage}
                alt={heroBike ? heroBike.name : "Cycle 365 premium bike"}
                className="relative mx-auto h-72 w-full object-contain sm:h-[420px]"
                onError={(event) => {
                  event.currentTarget.src = "/images/ttvega.png";
                }}
              />

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-white px-4 py-2 text-sm font-black text-[#0A0F1A]">
                  {heroBike ? heroBike.name : "Premium Bikes"}
                </span>
                {heroBike?.price && (
                  <span className="rounded-full bg-[#2388FF] px-4 py-2 text-sm font-black text-white">
                    ৳{heroBike.price.toLocaleString("en-BD")}
                  </span>
                )}
                {heroBike && (
                  <span className="text-sm font-semibold text-slate-400">
                    {heroBike.type}{heroBike.modelYear ? ` · ${heroBike.modelYear}` : ""}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Brand strip */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-10">
          <p className="text-center text-xs font-bold uppercase tracking-[0.3em] text-slate-400">
            Shop by Brand
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
            {brands
              .filter((brand) => brand !== "All")
              .map((brand) => (
                <button
                  key={brand}
                  type="button"
                  onClick={() => selectBrand(brand)}
                  className={`text-2xl font-black uppercase tracking-[0.08em] transition sm:text-3xl ${
                    activeBrand === brand ? "text-[#0A0F1A]" : "text-slate-300 hover:text-[#0A0F1A]"
                  }`}
                  aria-label={`Shop ${brand} bikes`}
                >
                  {brand}
                </button>
              ))}
          </div>
        </div>
      </section>

      {/* 5. Category tiles */}
      <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 sm:py-24">
        <div className="max-w-3xl">
          {sectionHeading("Shop by Category", "Find Your Ride")}
          <p className="mt-5 text-base leading-8 text-slate-500 sm:text-lg">
            Every rider is different. Choose the discipline that fits your roads, your goals
            and your style — we will bring the bike to you.
          </p>
        </div>

        <div
          className={`mt-12 grid gap-6 ${
            tiles.length >= 3
              ? "sm:grid-cols-2 lg:grid-cols-3"
              : tiles.length === 2
                ? "sm:grid-cols-2"
                : "sm:grid-cols-1"
          }`}
        >
          {tiles.map((tile) => (
            <button
              key={tile.type}
              type="button"
              onClick={() => selectCategory(tile.type)}
              className="group relative block h-80 w-full overflow-hidden rounded-[28px] bg-[#0A0F1A] text-left transition hover:shadow-[0_24px_50px_-20px_rgba(10,15,26,0.45)] sm:h-96"
              aria-label={`Shop ${tile.title}`}
            >
              <img
                src={tile.image}
                alt={tile.title}
                className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-105"
                onError={(event) => {
                  event.currentTarget.src = tile.fallbackImage;
                }}
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
                  {tile.count} {tile.count === 1 ? "bike" : "bikes"}
                </span>
                <span className="mt-2 block text-3xl font-black uppercase tracking-tight text-white">
                  {tile.title}
                </span>
                <span className="mt-2 block max-w-md text-sm leading-6 text-slate-200">
                  {tile.description}
                </span>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-white">
                  Shop Now
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2388FF] transition group-hover:bg-blue-600">
                    →
                  </span>
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 6. Featured bikes */}
      {featuredProducts.length > 0 && (
        <section id="featured" className="scroll-mt-24 bg-[#F4F6F8]">
          <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 sm:py-24">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-2xl">
                {sectionHeading("Hand-Picked", "Featured Bikes")}
                <p className="mt-4 text-base leading-7 text-slate-500">
                  Our most exclusive machines — top models from the current catalog,
                  available to pre-order now.
                </p>
              </div>
              <button
                type="button"
                onClick={viewAllBikes}
                className="text-sm font-bold uppercase tracking-wider text-[#0A0F1A] underline-offset-4 transition hover:text-[#2388FF] hover:underline"
              >
                View All →
              </button>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {featuredProducts.map((product) => renderBikeCard(product))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Promo banner */}
      <section className="bg-[#0A0F1A] text-white">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-20 sm:px-10 lg:grid-cols-2 lg:py-24">
          <div>
            {sectionHeading("Pre-Order Today", "Your Next Ride Starts Here", true)}
            <p className="mt-6 max-w-lg text-base leading-8 text-slate-300 sm:text-lg">
              Reserve your bike today and we will import it exclusively for you.
              Estimated delivery in 15–25 working days, quality checked before
              handover — anywhere in Bangladesh.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href={`https://wa.me/${phone}?text=${whatsappMessage}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-[#2388FF] px-8 py-4 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-blue-600"
              >
                Pre-Order on WhatsApp
              </a>
              <a
                href={`tel:${settings.contact_phone.replace(/[^0-9+]/g, "")}`}
                className="text-lg font-black tracking-tight text-white transition hover:text-[#2388FF]"
              >
                {settings.contact_phone}
              </a>
            </div>
            {promoBike && (
              <p className="mt-8 text-sm font-semibold text-slate-400">
                Featured: <span className="text-white">{promoBike.name}</span>
                {promoBike.price ? ` — ৳${promoBike.price.toLocaleString("en-BD")}` : ""}
              </p>
            )}
          </div>
          <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.04] p-6 sm:p-10">
            <img
              src={promoImage}
              alt={promoBike ? promoBike.name : "Sunpeed Invincible Expert"}
              className="mx-auto h-64 w-full object-contain sm:h-80"
              onError={(event) => {
                event.currentTarget.src = "/images/Sunpeed Invincible Expert.png";
              }}
            />
          </div>
        </div>
      </section>

      {/* 7b. Workshop servicing */}
      <section id="servicing" className="scroll-mt-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 sm:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              {sectionHeading("Workshop Services", "Workshop Servicing")}
              <p className="mt-5 text-base leading-8 text-slate-500 sm:text-lg">
                Keep your bike running smooth, safe and fast with a professional service
                at the Cycle 365 workshop in Dhaka — from a basic wash and lube to a
                full master service.
              </p>
            </div>
            <Link
              href="/servicing"
              className="text-sm font-bold uppercase tracking-wider text-[#2388FF] transition hover:text-[#0A0F1A]"
            >
              View All Services →
            </Link>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {SERVICE_PACKAGES.map((pkg) => (
              <article
                key={pkg.name}
                className={`relative flex flex-col rounded-[28px] p-8 ${
                  pkg.popular
                    ? "bg-[#0A0F1A] text-white shadow-[0_24px_50px_-20px_rgba(10,15,26,0.5)]"
                    : "bg-[#F4F6F8] ring-1 ring-slate-200/70"
                }`}
              >
                {pkg.popular && (
                  <span className="absolute -top-3.5 left-8 rounded-full bg-[#2388FF] px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-white">
                    Most Popular
                  </span>
                )}
                <h3 className="text-lg font-black uppercase leading-snug tracking-tight">
                  {pkg.name}
                </h3>
                <div className="mt-5 flex items-end gap-3">
                  <p className="text-4xl font-black tracking-tight">
                    {formatBDT(activePrice(pkg))}
                  </p>
                  {OFFER_ACTIVE && (
                    <p className="pb-1 text-base font-bold text-slate-400 line-through">
                      {formatBDT(pkg.regularPrice)}
                    </p>
                  )}
                </div>
                <ul className={`mt-6 flex-1 space-y-2.5 border-t pt-6 text-sm leading-6 ${pkg.popular ? "border-white/10" : "border-slate-200/80"}`}>
                  {pkg.features.slice(0, 4).map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${pkg.popular ? "text-[#2388FF]" : "text-green-600"}`} aria-hidden="true">
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                      <span className={pkg.popular ? "text-slate-200" : "text-slate-600"}>{feature}</span>
                    </li>
                  ))}
                  <li className={`text-xs font-bold uppercase tracking-wider ${pkg.popular ? "text-slate-400" : "text-slate-400"}`}>
                    + {pkg.features.length - 4} more included
                  </li>
                </ul>
                <a
                  href={waLink(phone, `Hello Cycle 365, I want to book ${pkg.name} (${formatBDT(pkg.regularPrice)}) for my bike. Please confirm a time.`)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-green-600 px-6 py-3 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-green-700"
                >
                  <WhatsAppIcon className="h-4 w-4" /> Book on WhatsApp
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Shop — full catalog */}
      <section id="bikes" className="scroll-mt-24 bg-[#F4F6F8]">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 sm:py-24">
          <div className="max-w-3xl">
            {sectionHeading("The Collection", "Shop All Bikes")}
            <p className="mt-5 text-base leading-8 text-slate-500 sm:text-lg">
              Explore a hand-picked range of premium road, gravel and time-trial bikes from leading
              international brands, available to pre-order anywhere in Bangladesh. Every bike is sourced
              to order and quality-checked before delivery, and our team offers free pre-order
              consultation to help you choose the right size and model.
            </p>
          </div>

          {/* Filter toolbar */}
          <div className="mt-12 border-y border-slate-300/70 py-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${activeCategory === category
                      ? "bg-[#0A0F1A] text-white"
                      : "border border-slate-300 bg-white text-slate-600 hover:border-[#0A0F1A] hover:text-[#0A0F1A]"
                      }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <div className="flex items-center gap-2 rounded-full border border-slate-300 bg-white px-4 transition focus-within:border-[#2388FF] sm:w-64">
                  <span className="text-base text-slate-400">⌕</span>
                  <label htmlFor="bike-search" className="sr-only">Search bikes</label>
                  <input
                    id="bike-search"
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search bikes or brands..."
                    className="w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-slate-400"
                  />
                </div>

                <label htmlFor="brand-filter" className="sr-only">Filter by brand</label>
                <select
                  id="brand-filter"
                  value={activeBrand}
                  onChange={(event) => setActiveBrand(event.target.value)}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 outline-none transition hover:border-[#0A0F1A] focus:border-[#2388FF]"
                >
                  {brands.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand === "All" ? "All Brands" : brand}
                    </option>
                  ))}
                </select>

                <label htmlFor="sort-bikes" className="sr-only">Sort bikes</label>
                <select
                  id="sort-bikes"
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 outline-none transition hover:border-[#0A0F1A] focus:border-[#2388FF]"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name">Name: A–Z</option>
                </select>
              </div>
            </div>
          </div>

          <div className="mt-7 flex items-center justify-between gap-4">
            <p className="text-sm text-slate-500">
              <span className="font-bold text-[#0A0F1A]">{filteredProducts.length}</span>{" "}
              {filteredProducts.length === 1 ? "product" : "products"}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-sm font-semibold text-slate-500 underline-offset-4 transition hover:text-[#2388FF] hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => renderBikeCard(product))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="mt-10 rounded-3xl bg-white px-5 py-16 text-center">
              <h3 className="text-2xl font-black">No bikes found</h3>
              <p className="mt-3 text-sm text-slate-500">
                No bikes match your current filters. Try a different search, or clear all filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 rounded-full bg-[#0A0F1A] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#2388FF]"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 9. Why Cycle 365 */}
      <section id="why" className="scroll-mt-24 bg-white">
        <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 sm:py-24">
          <div className="max-w-3xl">
            {sectionHeading("Why Cycle 365", "Buy With Confidence")}
          </div>

          <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Premium Imported Bikes",
                text: "Original road, gravel and TT bikes from leading international brands, sourced to order for you.",
                icon: (
                  <path d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 14.4 7.2 16.9l.9-5.4L4.2 7.7l5.4-.8L12 2z" />
                ),
              },
              {
                title: "Pre-Order in 15–25 Working Days",
                text: "Reserve your bike today and we will import it for you, with an estimated delivery time of 15–25 working days.",
                icon: (
                  <>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </>
                ),
              },
              {
                title: "Quality Checked Before Delivery",
                text: "Every bike is inspected and quality-checked by our team before it is handed over to you.",
                icon: (
                  <>
                    <path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6l7-3z" />
                    <path d="M9 12l2 2 4-4" />
                  </>
                ),
              },
              {
                title: "Nationwide Delivery Across Bangladesh",
                text: "Based in Dhaka and delivering across Bangladesh — order from anywhere in the country.",
                icon: (
                  <>
                    <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" />
                    <circle cx="7" cy="18" r="1.6" />
                    <circle cx="17" cy="18" r="1.6" />
                  </>
                ),
              },
            ].map((item) => (
              <div key={item.title} className="border-t-2 border-[#0A0F1A] pt-6">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="#2388FF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8">
                  {item.icon}
                </svg>
                <h3 className="mt-4 text-lg font-bold leading-6 tracking-tight">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Our Story */}
      <section id="about" className="scroll-mt-24 bg-[#F4F6F8]">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-20 sm:px-10 sm:py-24 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-[28px] bg-white p-4 shadow-sm">
            <img
              src="/images/sabbir.shop.png"
              alt="Inside the Cycle 365 shop in Dhaka"
              className="h-80 w-full rounded-3xl object-contain sm:h-[420px]"
              onError={(event) => {
                event.currentTarget.src = "/images/charon.png";
              }}
            />
            <span className="absolute bottom-7 left-7 rounded-full bg-[#0A0F1A] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-white">
              Dhaka, Bangladesh
            </span>
          </div>
          <div>
            <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.28em] text-[#2388FF]">
              <span className="h-[2px] w-10 bg-[#2388FF]" />
              Our Story
            </p>
            <h2 className="mt-4 text-4xl font-black leading-tight tracking-tight sm:text-5xl">
              {settings.about_title_line1}
              <span className="block text-[#2388FF]">{settings.about_title_highlight}</span>
            </h2>
            <p className="mt-6 leading-8 text-slate-600">
              {settings.about_text}
            </p>
            <a
              href={`https://wa.me/${phone}?text=${whatsappMessage}`}
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex items-center gap-3 border-b-2 border-[#2388FF] pb-2 text-sm font-bold uppercase tracking-wider transition hover:text-[#2388FF]"
            >
              Connect with Cycle 365 <span>→</span>
            </a>
          </div>
        </div>
      </section>

      {/* 11. Contact */}
      <section id="contact" className="scroll-mt-24 bg-[#0A0F1A] text-white">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 sm:px-10 sm:py-24 md:grid-cols-2 md:items-center">
          <div>
            {sectionHeading("Get in Touch", "Your Next Ride Starts Here.", true)}
            <p className="mt-6 max-w-lg leading-8 text-slate-300">
              Need the latest price or details about a bike? Contact our team
              to discuss your next ride — we reply fast on WhatsApp.
            </p>
            <a
              href={`https://wa.me/${phone}?text=${whatsappMessage}`}
              target="_blank"
              rel="noreferrer"
              className="mt-9 inline-flex rounded-full bg-[#2388FF] px-8 py-4 text-sm font-bold uppercase tracking-wider text-white transition hover:bg-blue-600"
            >
              Chat on WhatsApp
            </a>
          </div>

          <div className="border-t border-white/15 pt-10 md:border-l md:border-t-0 md:pl-12 md:pt-0">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">
              Visit Cycle 365
            </p>
            <p className="mt-5 text-2xl font-black tracking-tight">{settings.contact_address}</p>
            <p className="mt-4 text-base text-slate-300">
              Phone:{" "}
              <a href={`tel:${settings.contact_phone.replace(/[^0-9+]/g, "")}`} className="font-bold text-white transition hover:text-[#2388FF]">
                {settings.contact_phone}
              </a>
            </p>
            <div className="mt-8 flex flex-col gap-3">
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-bold uppercase tracking-wider text-blue-300 transition hover:text-white"
              >
                Follow us on Facebook →
              </a>
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-bold uppercase tracking-wider text-blue-300 transition hover:text-white"
              >
                Follow us on Instagram →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 12. Footer */}
      <footer className="bg-black text-white">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-16 sm:px-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/images/Cycle%20365%20Logo.png"
                alt="Cycle 365 logo"
                className="h-11 w-11 rounded-full bg-white object-contain p-1"
              />
              <p className="text-base font-black tracking-[0.1em]">CYCLE 365</p>
            </div>
            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Ride Every Day. Explore Every Path.
            </p>
            <p className="mt-4 max-w-xs text-sm leading-6 text-slate-400">
              Premium road, gravel and TT bikes, available to pre-order
              anywhere in Bangladesh.
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Shop</p>
            <ul className="mt-5 space-y-3 text-sm font-semibold">
              {navCategories.map((category) => (
                <li key={category}>
                  <button type="button" onClick={() => selectCategory(category)} className="transition hover:text-[#2388FF]">
                    {category}s
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={viewAllBikes} className="transition hover:text-[#2388FF]">
                  All Bikes
                </button>
              </li>
              <li>
                <a href="#featured" className="transition hover:text-[#2388FF]">Featured Bikes</a>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Support</p>
            <ul className="mt-5 space-y-3 text-sm font-semibold">
              <li><Link href="/preorder" className="transition hover:text-[#2388FF]">Pre-Order</Link></li>
              <li><Link href="/servicing" className="transition hover:text-[#2388FF]">Bike Servicing</Link></li>
              <li><Link href="/my-orders" className="transition hover:text-[#2388FF]">My Orders</Link></li>
              <li><Link href="/cart" className="transition hover:text-[#2388FF]">Cart</Link></li>
              <li><Link href="/login" className="transition hover:text-[#2388FF]">Login</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Contact</p>
            <ul className="mt-5 space-y-3 text-sm leading-6 text-slate-300">
              <li>{settings.contact_address}</li>
              <li>
                Phone:{" "}
                <a href={`tel:${settings.contact_phone.replace(/[^0-9+]/g, "")}`} className="font-semibold text-white transition hover:text-[#2388FF]">
                  {settings.contact_phone}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${phone}?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-white transition hover:text-[#2388FF]"
                >
                  WhatsApp Us →
                </a>
              </li>
              <li>
                <a href={settings.facebook_url} target="_blank" rel="noreferrer" className="transition hover:text-[#2388FF]">Facebook</a>
                {" · "}
                <a href={settings.instagram_url} target="_blank" rel="noreferrer" className="transition hover:text-[#2388FF]">Instagram</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-6 text-sm text-slate-400 sm:px-10 md:flex-row md:items-center md:justify-between">
            <p>{settings.footer_text}</p>
            <p>
              Designed &amp; developed by{" "}
              <a
                href="https://my-portfolio-taupe-five-97.vercel.app/"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-white transition hover:text-[#2388FF]"
              >
                Nafis Ahmed Sani
              </a>
            </p>
            <a href="#home" className="font-bold text-white transition hover:text-[#2388FF]">
              Back to top ↑
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
