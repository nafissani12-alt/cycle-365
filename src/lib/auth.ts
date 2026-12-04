import { createClient } from "@/lib/supabase/client";

export type Role = "CUSTOMER" | "SELLER" | "ADMIN" | "SUPER_ADMIN";

export type Profile = {
  id: string;
  email: string | null;
  name: string | null;
  role: Role;
  created_at?: string;
};

export type BikeRow = {
  id: number;
  name: string;
  brand: string;
  type: string;
  price: number | null;
  model_year: number | null;
  image: string | null;
  delivery: string;
  post_url: string | null;
  seller_id: string | null;
  is_active?: boolean;
  created_at?: string;
};

/** Get the logged-in user + their profile (role). Returns null if not logged in. */
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = createClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  if (!data) {
    // Profile row missing (trigger may not have run) — treat as CUSTOMER.
    return {
      id: user.id,
      email: user.email ?? null,
      name: null,
      role: "CUSTOMER",
    };
  }
  return data as Profile;
}

export async function signOut() {
  const supabase = createClient();
  if (supabase) await supabase.auth.signOut();
}

export function redirectPathForRole(role: Role): string {
  if (role === "ADMIN" || role === "SUPER_ADMIN") return "/admin";
  if (role === "SELLER") return "/seller";
  return "/";
}

export function isAdmin(role?: Role | null): boolean {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}
