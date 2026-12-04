"use client";
import { use } from "react";
import EditBike from "@/components/EditBike";
export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <EditBike bikeId={id} redirectTo="/admin/bikes" />;
}
