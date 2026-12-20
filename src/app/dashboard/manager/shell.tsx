"use client";

import {
  ClipboardList,
  LayoutDashboard,
  PlusCircle,
  Store,
  User,
} from "lucide-react";
import DashboardShell from "@/components/dashboard-shell";

const nav = [
  { href: "/dashboard/manager", label: "Overview", icon: <LayoutDashboard className="h-4.5 w-4.5" /> },
  { href: "/dashboard/manager/my-store", label: "My Store", icon: <Store className="h-4.5 w-4.5" /> },
  { href: "/dashboard/manager/add-product", label: "Add Product", icon: <PlusCircle className="h-4.5 w-4.5" /> },
  { href: "/dashboard/manager/manage-orders", label: "Manage Orders", icon: <ClipboardList className="h-4.5 w-4.5" /> },
  { href: "/dashboard/manager/profile", label: "Profile", icon: <User className="h-4.5 w-4.5" /> },
];

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="manager" title="Store Manager" nav={nav}>
      {children}
    </DashboardShell>
  );
}
