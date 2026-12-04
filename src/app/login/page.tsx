"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getCurrentProfile, redirectPathForRole } from "@/lib/auth";

function friendlyError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("invalid login credentials")) return "Incorrect email or password. Please check your details and try again.";
  if (m.includes("email not confirmed")) return "Your email address has not been confirmed yet. Please click the confirmation link in your email, or contact the administrator for help.";
  if (m.includes("user not found")) return "No account was found for this email address. Please register first.";
  return msg;
}

function safeNext(raw: string | null): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  return raw;
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setInfo("");
    const supabase = createClient();
    if (!supabase) {
      setError("Sign-in is temporarily unavailable. Please try again later.");
      return;
    }
    setLoading(true);
    const { error: signError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (signError) {
      setLoading(false);
      setError(friendlyError(signError.message));
      return;
    }
    const profile = await getCurrentProfile();
    setLoading(false);
    if (next) { router.push(next); router.refresh(); return; }
    router.push(profile ? redirectPathForRole(profile.role) : "/");
    router.refresh();
  }

  async function handleForgot() {
    setError(""); setInfo("");
    if (!email.trim()) { setError("Please enter your email address above, then click Forgot password again."); return; }
    const supabase = createClient();
    if (!supabase) { setError("This service is temporarily unavailable. Please try again later."); return; }
    const redirectTo = typeof window !== "undefined" ? `${window.location.origin}/login` : undefined;
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    if (err) { setError(friendlyError(err.message)); return; }
    setInfo("A password reset email has been sent. Please check your inbox and follow the link to reset your password.");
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
        <h1 className="mt-6 text-center text-3xl font-black">Login</h1>
        <p className="mt-2 text-center text-sm text-slate-500">Sign in to continue. You will be redirected to the correct panel for your role — Admin, Seller or Customer.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="text-xs font-bold uppercase tracking-wider text-slate-500">Email</label>
            <input id="login-email" type="email" required autoComplete="email" className={`${inputCls} mt-1`} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label htmlFor="login-password" className="text-xs font-bold uppercase tracking-wider text-slate-500">Password</label>
            <div className="relative mt-1">
              <input id="login-password" type={showPw ? "text" : "password"} required autoComplete="current-password" className={`${inputCls} pr-20`} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#2388FF]">
                {showPw ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
          {info && <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-800">{info}</p>}
          <button type="submit" disabled={loading} className="w-full rounded-full bg-[#2388FF] py-4 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <button type="button" onClick={handleForgot} className="mt-4 w-full text-center text-sm font-semibold text-slate-500 hover:text-[#2388FF]">
          Forgot password?
        </button>

        <div className="mt-5 rounded-2xl bg-[#F4F7FB] px-4 py-4 text-center text-sm text-slate-600">
          Don’t have an account?{" "}
          <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"} className="font-black text-[#2388FF]">Create an account →</Link>
        </div>
        <Link href="/" className="mt-4 block text-center text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-[#2388FF]">← Back to Homepage</Link>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center bg-[#101827]"><p className="text-sm font-semibold text-white">Loading...</p></main>}>
      <LoginForm />
    </Suspense>
  );
}
