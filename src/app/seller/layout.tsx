"use client";

import PanelLayout from "@/components/PanelLayout";

export default function SellerLayout({ children }: { children: React.ReactNode }) {
  return (
    <PanelLayout
      allowed={["SELLER", "ADMIN", "SUPER_ADMIN"]}
      title="Seller Panel"
      links={[
        { href: "/seller", label: "Dashboard" },
        { href: "/seller/bikes", label: "My Bikes" },
        { href: "/seller/bikes/new", label: "Add Bike" },
        { href: "/", label: "← Website" },
      ]}
    >
      {children}
    </PanelLayout>
  );
}
