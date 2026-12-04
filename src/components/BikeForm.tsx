"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { BikeRow } from "@/lib/auth";
import ImageUpload from "@/components/ImageUpload";

type Props = {
  /** Existing bike when editing; undefined when adding new. */
  initial?: BikeRow;
  /** Seller id to save on new bikes. Admin adding own-shop bike => null. */
  sellerId: string | null;
  /** Where to go after save, e.g. "/admin/bikes" or "/seller/bikes". */
  redirectTo: string;
};

const TYPES = ["Road Bike", "Gravel Bike", "TT Bike", "MTB"];

export default function BikeForm({ initial, sellerId, redirectTo }: Props) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [brand, setBrand] = useState(initial?.brand ?? "");
  const [type, setType] = useState(initial?.type ?? "Road Bike");
  const [price, setPrice] = useState(
    initial?.price != null ? String(initial.price) : ""
  );
  const [modelYear, setModelYear] = useState(
    initial?.model_year != null ? String(initial.model_year) : ""
  );
  const [delivery, setDelivery] = useState(
    initial?.delivery ?? "15–25 working days"
  );
  const [postUrl, setPostUrl] = useState(initial?.post_url ?? "");
  const [image, setImage] = useState(initial?.image ?? "");
  const [isActive, setIsActive] = useState(initial?.is_active ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim() || !brand.trim()) {
      setError("Please enter the bike name and brand.");
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setError("Supabase is not configured yet. Please check .env.local.");
      return;
    }
    setSaving(true);
    const payload = {
      name: name.trim(),
      brand: brand.trim(),
      type,
      price: price.trim() === "" ? null : Number(price),
      model_year: modelYear.trim() === "" ? null : Number(modelYear),
      delivery: delivery.trim() || "15–25 working days",
      post_url: postUrl.trim() || null,
      image: image || null,
      is_active: isActive,
    };
    let result;
    if (initial) {
      result = await supabase
        .from("bikes")
        .update(payload)
        .eq("id", initial.id);
    } else {
      result = await supabase
        .from("bikes")
        .insert({ ...payload, seller_id: sellerId });
    }
    setSaving(false);
    if (result.error) {
      setError(`Could not save this bike: ${result.error.message}`);
      return;
    }
    router.push(redirectTo);
    router.refresh();
  }

  const inputCls =
    "w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-[#2388FF]";
  const labelCls = "mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className={labelCls}>Bike Photo</label>
        <ImageUpload value={image} onChange={setImage} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Bike Name *</label>
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Sunpeed Triton 2026" />
        </div>
        <div>
          <label className={labelCls}>Brand *</label>
          <input className={inputCls} value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Sunpeed / Sava / Twitter / Java" />
        </div>
        <div>
          <label className={labelCls}>Type</label>
          <select className={inputCls} value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Price (৳) — leave empty to show &quot;Price on Request&quot;</label>
          <input className={inputCls} type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="47599" />
        </div>
        <div>
          <label className={labelCls}>Model Year</label>
          <input className={inputCls} type="number" value={modelYear} onChange={(e) => setModelYear(e.target.value)} placeholder="2026" />
        </div>
        <div>
          <label className={labelCls}>Delivery Time</label>
          <input className={inputCls} value={delivery} onChange={(e) => setDelivery(e.target.value)} />
        </div>
      </div>
      <div>
        <label className={labelCls}>Facebook Post URL (optional)</label>
        <input className={inputCls} value={postUrl} onChange={(e) => setPostUrl(e.target.value)} placeholder="https://www.facebook.com/share/p/..." />
      </div>
      <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-5 w-5 accent-[#2388FF]" />
        <span className="text-sm font-semibold">Show on homepage (Active)</span>
        <span className="text-xs text-slate-500">— turning this off hides the bike; it will not be deleted</span>
      </label>
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="rounded-full bg-[#101827] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#2388FF] disabled:opacity-60">
          {saving ? "Saving..." : initial ? "Update Bike" : "Add Bike"}
        </button>
        <button type="button" onClick={() => router.push(redirectTo)} className="rounded-full border border-slate-300 px-7 py-3.5 text-sm font-bold">
          Cancel
        </button>
      </div>
    </form>
  );
}
