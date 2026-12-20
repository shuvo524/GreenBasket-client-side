"use client";

import {
  LayoutDashboard,
  Receipt,
  Store,
  TicketPercent,
  User,
  Users,
} from "lucide-react";
import DashboardShell from "@/components/dashboard-shell";

const nav = [
  { href: "/dashboard/admin", label: "Overview", icon: <LayoutDashboard className="h-4.5 w-4.5" /> },
  { href: "/dashboard/admin/managers", label: "Store Managers", icon: <Users className="h-4.5 w-4.5" /> },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: <Receipt className="h-4.5 w-4.5" /> },
  { href: "/dashboard/admin/stores", label: "Stores", icon: <Store className="h-4.5 w-4.5" /> },
  { href: "/dashboard/admin/coupons", label: "Coupons", icon: <TicketPercent className="h-4.5 w-4.5" /> },
  { href: "/dashboard/admin/profile", label: "Profile", icon: <User className="h-4.5 w-4.5" /> },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="admin" title="Admin Dashboard" nav={nav}>
      {children}
    </DashboardShell>
  );
}
