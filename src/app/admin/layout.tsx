"use client";

import PanelLayout from "@/components/PanelLayout";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <PanelLayout
      allowed={["ADMIN", "SUPER_ADMIN"]}
      title="Admin Panel"
      links={[
        { href: "/admin", label: "Dashboard" },
        { href: "/admin/bikes", label: "Bikes" },
        { href: "/admin/bikes/new", label: "Add Bike" },
        { href: "/admin/orders", label: "Orders" },
        { href: "/admin/preorders", label: "Pre-orders" },
        { href: "/admin/users", label: "Users & Roles" },
        { href: "/admin/sellers", label: "Sellers" },
        { href: "/admin/pages", label: "Page Management" },
        { href: "/admin/settings", label: "Settings" },
        { href: "/", label: "View Site ↗" },
      ]}
    >
      {children}
    </PanelLayout>
  );
}
