"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { BikeRow } from "@/lib/auth";
import BikeForm from "@/components/BikeForm";

type Props = {
  bikeId: string;
  redirectTo: string;
  /** If set, only allow editing when bike.seller_id matches (seller panel). */
  ownSellerId?: string | null;
};

export default function EditBike({ bikeId, redirectTo, ownSellerId }: Props) {
  const [bike, setBike] = useState<BikeRow | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      if (!supabase) { setError("Supabase is not configured yet."); return; }
      const { data, error: err } = await supabase.from("bikes").select("*").eq("id", bikeId).single();
      if (err || !data) { setError("This bike could not be found."); return; }
      if (ownSellerId !== undefined && data.seller_id !== ownSellerId) {
        setError("This is not your bike — you do not have permission to edit it.");
        return;
      }
      setBike(data as BikeRow);
    })();
  }, [bikeId, ownSellerId]);

  if (error) return <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>;
  if (!bike) return <p className="text-sm text-slate-500">Loading...</p>;

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
      <h1 className="mb-6 text-2xl font-black">Edit Bike — {bike.name}</h1>
      <BikeForm initial={bike} sellerId={bike.seller_id} redirectTo={redirectTo} />
    </div>
  );
}
