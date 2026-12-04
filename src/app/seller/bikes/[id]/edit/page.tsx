"use client";
import { use, useEffect, useState } from "react";
import EditBike from "@/components/EditBike";
import { getCurrentProfile } from "@/lib/auth";
export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [ownId, setOwnId] = useState<string | null | undefined>(undefined);
  useEffect(() => { getCurrentProfile().then((p) => setOwnId(p?.id ?? null)); }, []);
  if (ownId === undefined) return <p className="text-sm text-slate-500">Loading...</p>;
  // Admin/Super Admin can edit any bike from admin panel; seller panel restricts to own.
  return <EditBike bikeId={id} redirectTo="/seller/bikes" ownSellerId={ownId} />;
}
