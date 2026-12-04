"use client";
import SiteSettingsForm from "@/components/SiteSettingsForm";
export default function AdminPages() {
  return (
    <div>
      <h1 className="text-3xl font-black">Page Management</h1>
      <p className="mt-1 mb-6 text-sm text-slate-500">Edit all homepage content, the hero image, contact details and social links from here — no code changes required.</p>
      <SiteSettingsForm />
    </div>
  );
}
