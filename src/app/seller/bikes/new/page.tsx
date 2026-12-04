"use client";
import { useEffect, useState } from "react";
import BikeForm from "@/components/BikeForm";
import { getCurrentProfile } from "@/lib/auth";
export default function SellerNewBike() {
  const [sellerId, setSellerId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => { getCurrentProfile().then((p) => { setSellerId(p?.id ?? null); setReady(true); }); }, []);
  if (!ready) return <p className="text-sm text-slate-500">Loading...</p>;
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
      <h1 className="mb-6 text-2xl font-black">Add New Bike (My Bike)</h1>
      <BikeForm sellerId={sellerId} redirectTo="/seller/bikes" />
    </div>
  );
}
