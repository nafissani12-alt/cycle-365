"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { DEFAULT_SETTINGS, type SiteSettings } from "@/lib/settings";
import ImageUpload from "@/components/ImageUpload";

type Field = { key: keyof SiteSettings; label: string; textarea?: boolean };

const FIELDS: { section: string; fields: Field[] }[] = [
  {
    section: "Announcement & Hero",
    fields: [
      { key: "announcement_text", label: "Announcement bar text (shown at the very top)" },
      { key: "hero_badge", label: "Hero badge / small heading text" },
      { key: "hero_title_line1", label: "Hero title — line 1" },
      { key: "hero_title_highlight", label: "Hero title — highlighted line (shown in blue)" },
      { key: "hero_title_line2", label: "Hero title — line 2" },
      { key: "hero_title_line3", label: "Hero title — line 3" },
      { key: "hero_subtitle", label: "Hero subtitle", textarea: true },
    ],
  },
  {
    section: "About",
    fields: [
      { key: "about_title_line1", label: "About title — line 1" },
      { key: "about_title_highlight", label: "About title — highlight" },
      { key: "about_text", label: "About text", textarea: true },
    ],
  },
  {
    section: "Contact & Social",
    fields: [
      { key: "contact_address", label: "Address" },
      { key: "contact_phone", label: "Phone (displayed on the site)" },
      { key: "whatsapp_number", label: "WhatsApp number (starting with 880, without a +)" },
      { key: "facebook_url", label: "Facebook URL" },
      { key: "instagram_url", label: "Instagram URL" },
    ],
  },
  {
    section: "Footer",
    fields: [{ key: "footer_text", label: "Footer text" }],
  },
];

export default function SiteSettingsForm() {
  const [form, setForm] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      if (!supabase) { setError("Supabase is not configured yet. Please check .env.local."); setLoading(false); return; }
      const { data } = await supabase.from("site_settings").select("*").eq("id", 1).single();
      if (data) setForm({ ...DEFAULT_SETTINGS, ...(data as SiteSettings) });
      setLoading(false);
    })();
  }, []);

  function set(key: keyof SiteSettings, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg(""); setError("");
    const supabase = createClient();
    if (!supabase) { setError("Supabase is not configured yet."); return; }
    setSaving(true);
    const { updated_at: _ignore, ...rest } = form;
    void _ignore;
    const { error: err } = await supabase
      .from("site_settings")
      .upsert({ ...rest, id: 1, updated_at: new Date().toISOString() });
    setSaving(false);
    if (err) { setError(`Could not save your changes: ${err.message} — please make sure supabase-setup.sql has been run.`); return; }
    setMsg("Saved successfully. Refresh the homepage to see the updated content.");
  }

  const inputCls = "w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-[#2388FF]";
  const labelCls = "mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500";

  if (loading) return <p className="text-sm text-slate-500">Loading...</p>;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
      {FIELDS.map((group) => (
        <section key={group.section} className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-5 text-lg font-black">{group.section}</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {group.fields.map((f) => (
              <div key={f.key} className={f.textarea ? "sm:col-span-2" : ""}>
                <label className={labelCls}>{f.label}</label>
                {f.textarea ? (
                  <textarea rows={3} className={inputCls} value={String(form[f.key] ?? "")} onChange={(e) => set(f.key, e.target.value)} />
                ) : (
                  <input className={inputCls} value={String(form[f.key] ?? "")} onChange={(e) => set(f.key, e.target.value)} />
                )}
              </div>
            ))}
            {group.section === "Announcement & Hero" && (
              <div className="sm:col-span-2">
                <label className={labelCls}>Hero Photo (drag &amp; drop)</label>
                <ImageUpload prefix="site/" value={form.hero_image ?? ""} onChange={(url) => setForm((prev) => ({ ...prev, hero_image: url || null }))} />
              </div>
            )}
          </div>
        </section>
      ))}
      {msg && <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-bold text-green-800">{msg}</p>}
      <button type="submit" disabled={saving} className="rounded-full bg-[#101827] px-8 py-4 text-sm font-bold text-white hover:bg-[#2388FF] disabled:opacity-60">
        {saving ? "Saving..." : "Save All Changes"}
      </button>
    </form>
  );
}
