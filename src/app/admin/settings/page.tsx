"use client";
import SiteSettingsForm from "@/components/SiteSettingsForm";
export default function AdminSettings() {
  return (
    <div>
      <h1 className="text-3xl font-black">Settings</h1>
      <p className="mt-1 mb-6 text-sm text-slate-500">Site settings — this is the same form as Page Management. Changes made in either place apply across the site.</p>
      <SiteSettingsForm />
    </div>
  );
}
