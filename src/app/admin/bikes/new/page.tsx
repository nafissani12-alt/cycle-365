"use client";
import BikeForm from "@/components/BikeForm";
export default function AdminNewBike() {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
      <h1 className="mb-6 text-2xl font-black">Add New Bike (Cycle 365)</h1>
      <BikeForm sellerId={null} redirectTo="/admin/bikes" />
    </div>
  );
}
