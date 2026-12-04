"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { getCurrentProfile, type Profile, type Role } from "@/lib/auth";

const ROLES: Role[] = ["CUSTOMER", "SELLER", "ADMIN", "SUPER_ADMIN"];
const FILTERS = ["ALL", ...ROLES] as const;

export default function AdminUsers() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [me, setMe] = useState<Profile | null>(null);
  const [filter, setFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    (async () => {
      const profile = await getCurrentProfile();
      setMe(profile);
      const supabase = createClient();
      if (!supabase) { setLoading(false); return; }
      const { data } = await supabase.from("profiles").select("*").order("created_at", { ascending: false });
      setUsers((data || []) as Profile[]);
      setLoading(false);
    })();
  }, []);

  const isSuper = me?.role === "SUPER_ADMIN";
  const visible = filter === "ALL" ? users : users.filter((u) => u.role === filter);

  async function changeRole(user: Profile, role: Role) {
    if (!isSuper) return;
    if (user.id === me?.id) { setMsg("You cannot change your own role."); return; }
    const supabase = createClient();
    if (!supabase) return;
    const { error } = await supabase.from("profiles").update({ role }).eq("id", user.id);
    if (error) { setMsg(`Could not update the role: ${error.message}`); return; }
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, role } : u)));
    setMsg(`${user.email} — role is now ${role}`);
  }

  return (
    <div>
      <h1 className="text-3xl font-black">Users &amp; Roles</h1>
      <p className="mt-1 text-sm text-slate-500">
        {isSuper ? "You are signed in as SUPER_ADMIN — you can change user roles." : "Only a SUPER_ADMIN can change roles. You have view-only access."}
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f} type="button" onClick={() => setFilter(f)} className={`rounded-full px-4 py-2 text-xs font-bold ${filter === f ? "bg-[#101827] text-white" : "border border-slate-300 bg-white"}`}>
            {f} {f !== "ALL" ? `(${users.filter((u) => u.role === f).length})` : `(${users.length})`}
          </button>
        ))}
      </div>
      {msg && <p className="mt-4 rounded-xl bg-blue-50 px-4 py-3 text-sm font-medium text-blue-800">{msg}</p>}
      {loading ? <p className="mt-6 text-sm text-slate-500">Loading...</p> : (
        <div className="mt-5 overflow-x-auto rounded-3xl bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead><tr className="border-b text-xs uppercase tracking-wider text-slate-500"><th className="px-5 py-4">Name</th><th className="px-5 py-4">Email</th><th className="px-5 py-4">Role</th></tr></thead>
            <tbody>
              {visible.map((u) => (
                <tr key={u.id} className="border-b last:border-0">
                  <td className="px-5 py-4 font-bold">{u.name || "—"}{u.id === me?.id ? " (You)" : ""}</td>
                  <td className="px-5 py-4 text-slate-600">{u.email}</td>
                  <td className="px-5 py-4">
                    {isSuper && u.id !== me?.id ? (
                      <select value={u.role} onChange={(e) => changeRole(u, e.target.value as Role)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold">
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    ) : (
                      <span className="rounded-full bg-[#F4F7FB] px-3 py-1.5 text-xs font-bold">{u.role}</span>
                    )}
                  </td>
                </tr>
              ))}
              {visible.length === 0 && <tr><td colSpan={3} className="px-5 py-8 text-center text-slate-500">No users found for this role</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
