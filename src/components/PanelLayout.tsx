"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getCurrentProfile, signOut, type Profile, type Role } from "@/lib/auth";

type Props = {
  allowed: Role[];
  title: string;
  links: { href: string; label: string }[];
  children: React.ReactNode;
};

/** Sidebar layout + role guard for /admin and /seller. */
export default function PanelLayout(props: Props) {
  // usePathname() needs a Suspense boundary under Cache Components (Next 16).
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F4F7FB]">
          <p className="text-sm font-semibold text-slate-500">Loading panel...</p>
        </main>
      }
    >
      <PanelLayoutInner {...props} />
    </Suspense>
  );
}

function PanelLayoutInner({ allowed, title, links, children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [checking, setChecking] = useState(true);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const p = await getCurrentProfile();
      if (!active) return;
      if (!p) {
        router.push("/login");
        return;
      }
      if (!allowed.includes(p.role)) {
        setDenied(true);
        setChecking(false);
        return;
      }
      setProfile(p);
      setChecking(false);
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleLogout() {
    await signOut();
    router.push("/login");
    router.refresh();
  }

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F7FB]">
        <p className="text-sm font-semibold text-slate-500">Loading panel...</p>
      </main>
    );
  }

  if (denied) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F4F7FB] px-5">
        <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-black">Access Denied</h1>
          <p className="mt-2 text-sm text-slate-500">Your role does not have permission to access this panel.</p>
          <Link href="/" className="mt-5 inline-block rounded-full bg-[#101827] px-6 py-3 text-sm font-bold text-white">Go to Homepage</Link>
        </div>
      </main>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F4F7FB] text-[#101827]">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-[#101827] p-6 text-white md:flex">
        <Link href="/" className="text-lg font-black tracking-[0.12em]">CYCLE 365</Link>
        <p className="mt-1 text-[10px] font-semibold tracking-[0.15em] text-slate-400">{title}</p>
        <nav className="mt-8 space-y-1.5">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`block rounded-xl px-4 py-3 text-sm font-semibold transition ${
                pathname === l.href ? "bg-[#2388FF] text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto border-t border-white/10 pt-5">
          <p className="truncate text-sm font-bold">{profile?.name || profile?.email}</p>
          <p className="mt-0.5 text-xs font-bold uppercase tracking-wider text-[#5BA5FF]">
            {profile?.role === "SUPER_ADMIN" ? "SUPER ADMIN (Owner)" : profile?.role}
          </p>
          <button type="button" onClick={handleLogout} className="mt-4 w-full rounded-full border border-white/25 py-2.5 text-sm font-bold hover:bg-white hover:text-[#101827]">
            Logout
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Mobile top bar */}
        <div className="flex items-center justify-between bg-[#101827] px-5 py-4 text-white md:hidden">
          <span className="font-black tracking-widest">CYCLE 365 · {title}</span>
          <button type="button" onClick={handleLogout} className="text-sm font-bold text-[#5BA5FF]">Logout</button>
        </div>
        <nav className="flex gap-2 overflow-x-auto bg-white px-5 py-3 md:hidden">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold ${pathname === l.href ? "bg-[#101827] text-white" : "border border-slate-200"}`}>
              {l.label}
            </Link>
          ))}
        </nav>
        <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
