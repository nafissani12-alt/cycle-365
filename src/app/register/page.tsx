"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getCurrentProfile, redirectPathForRole } from "@/lib/auth";

function safeNext(raw: string | null): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [doneNoSession, setDoneNoSession] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 6) { setError("Password must be at least 6 characters long."); return; }
    if (password !== confirm) { setError("Password and Confirm Password do not match. Please enter them again."); return; }
    const supabase = createClient();
    if (!supabase) { setError("Registration is temporarily unavailable. Please try again later."); return; }
    setLoading(true);
    const { data, error: signError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { name: name.trim() } },
    });
    if (signError) {
      setLoading(false);
      const m = signError.message.toLowerCase();
      setError(m.includes("already registered") ? "An account with this email already exists. Please sign in instead." : signError.message);
      return;
    }
    if (data.user && data.session) {
      await supabase.from("profiles").upsert({ id: data.user.id, email: email.trim(), name: name.trim() });
    }
    setLoading(false);
    if (data.session) {
      if (next) { router.push(next); router.refresh(); return; }
      const profile = await getCurrentProfile();
      router.push(profile ? redirectPathForRole(profile.role) : "/");
      router.refresh();
    } else {
      // If email confirmation is enabled, no session is returned here
      setDoneNoSession(true);
    }
  }

  const inputCls = "w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-[#2388FF] focus:ring-2 focus:ring-[#2388FF]/20";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#101827] px-5 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <div className="flex flex-col items-center text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/Cycle%20365%20Logo.png" alt="Cycle 365" className="h-16 w-16 object-contain" />
          <p className="mt-3 text-lg font-black tracking-[0.12em]">CYCLE 365</p>
          <p className="text-[10px] font-semibold tracking-[0.15em] text-slate-500">RIDE EVERY DAY. EXPLORE EVERY PATH.</p>
        </div>
        <h1 className="mt-6 text-center text-3xl font-black">Register</h1>
        <p className="mt-2 text-center text-sm text-slate-500">New accounts are created as Customer. Seller and Admin roles are assigned by the Super Admin.</p>

        {doneNoSession ? (
          <div className="mt-6 rounded-xl bg-green-50 px-4 py-4 text-sm font-medium text-green-800">
            Your account has been created. If email confirmation is required, please check your inbox. Otherwise, you can now{" "}
            <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-bold underline">Sign In</Link>.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Full Name</label>
              <input type="text" required autoComplete="name" className={`${inputCls} mt-1`} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Email</label>
              <input type="email" required autoComplete="email" className={`${inputCls} mt-1`} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Password</label>
              <div className="relative mt-1">
                <input type={showPw ? "text" : "password"} required minLength={6} autoComplete="new-password" className={`${inputCls} pr-20`} placeholder="At least 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#2388FF]">{showPw ? "Hide" : "Show"}</button>
              </div>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Confirm Password</label>
              <input type={showPw ? "text" : "password"} required autoComplete="new-password" className={`${inputCls} mt-1`} placeholder="Enter your password again" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
            {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
            <button type="submit" disabled={loading} className="w-full rounded-full bg-[#2388FF] py-4 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>
        )}
        <div className="mt-5 rounded-2xl bg-[#F4F7FB] px-4 py-4 text-center text-sm text-slate-600">
          Already have an account? <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-black text-[#2388FF]">Sign In →</Link>
        </div>
        <Link href="/" className="mt-4 block text-center text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-[#2388FF]">← Back to Homepage</Link>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center bg-[#101827]"><p className="text-sm font-semibold text-white">Loading...</p></main>}>
      <RegisterForm />
    </Suspense>
  );
}
