"use client";

import {
  CreditCard,
  Heart,
  LayoutDashboard,
  Package,
  ShoppingBasket,
  User,
} from "lucide-react";
import DashboardShell from "@/components/dashboard-shell";

const nav = [
  { href: "/dashboard/customer", label: "Overview", icon: <LayoutDashboard className="h-4.5 w-4.5" /> },
  { href: "/dashboard/customer/my-cart", label: "My Cart", icon: <ShoppingBasket className="h-4.5 w-4.5" /> },
  { href: "/dashboard/customer/checkout", label: "Checkout", icon: <CreditCard className="h-4.5 w-4.5" /> },
  { href: "/dashboard/customer/my-orders", label: "My Orders", icon: <Package className="h-4.5 w-4.5" /> },
  { href: "/dashboard/customer/wishlist", label: "Wishlist", icon: <Heart className="h-4.5 w-4.5" /> },
  { href: "/dashboard/customer/profile", label: "Profile", icon: <User className="h-4.5 w-4.5" /> },
];

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardShell role="customer" title="Customer Dashboard" nav={nav} showAi>
      {children}
    </DashboardShell>
  );
}
