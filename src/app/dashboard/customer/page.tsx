"use client";

import { motion } from "motion/react";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Heart,
  Package,
  ShoppingBasket,
  Store,
  Wallet,
  XCircle,
} from "lucide-react";
import { apiGet } from "@/lib/api";
import { formatDate, money } from "@/lib/format";
import type { Order } from "@/lib/types";
import { useCurrentUser } from "@/hooks/use-shop";
import { Badge, Card, EmptyState, LinkButton, PageHeader, Skeleton, StatCard } from "@/components/ui";

interface CustomerStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalSpent: number;
  recentOrders: Order[];
}

const quickLinks = [
  { href: "/shop", label: "Shop groceries", text: "Browse fresh products", icon: <ShoppingBasket className="h-5 w-5" /> },
  { href: "/dashboard/customer/my-cart", label: "My cart", text: "Review items & checkout", icon: <ShoppingBasket className="h-5 w-5" /> },
  { href: "/dashboard/customer/my-orders", label: "My orders", text: "Track your deliveries", icon: <Package className="h-5 w-5" /> },
  { href: "/dashboard/customer/wishlist", label: "Wishlist", text: "Your saved favourites", icon: <Heart className="h-5 w-5" /> },
];

export default function CustomerOverviewPage() {
  const { user } = useCurrentUser();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["customer-stats"],
    queryFn: () => apiGet<CustomerStats>("/api/customer/stats"),
  });

  const rawFirstName = user?.name?.trim().split(/\s+/)[0];
  // Demo/seed accounts may carry the brand as their name ("GreenBasket ...");
  // never greet the shop itself — fall back to the generic heading.
  const firstName =
    rawFirstName && rawFirstName.toLowerCase() !== "greenbasket" ? rawFirstName : undefined;

  return (
    <motion.div
      initial={{ y: 20, scale: 0.995 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className="min-w-0"
    >
      <PageHeader
        title={firstName ? `Hello, ${firstName}` : "Customer Overview"}
        subtitle="Your orders, spending and recent grocery runs at a glance."
        action={<LinkButton href="/shop">Shop now <ArrowRight className="h-4.5 w-4.5" /></LinkButton>}
      />

      {isError && (
        <p className="mb-6 rounded-2xl bg-[#450a0a] px-4 py-3 text-sm font-medium text-red-300">
          {error instanceof Error ? error.message : "Could not load your overview."}
        </p>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 min-[1440px]:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 min-[1440px]:grid-cols-5 [&>*]:bg-gradient-to-br! [&>*:nth-child(odd)]:from-[#cfe3b8]! [&>*:nth-child(odd)]:via-[#14503a]! [&>*:nth-child(odd)]:to-[#1a6b4a]! [&>*:nth-child(even)]:from-[#0d4a34]! [&>*:nth-child(even)]:via-[#14503a]! [&>*:nth-child(even)]:to-[#1a6b4a]! [&>*]:border-[#c9a227]/50!">
          <StatCard label="Total orders" value={data?.totalOrders ?? 0} icon={<Package className="h-5 w-5" />} />
          <StatCard label="Pending orders" value={data?.pendingOrders ?? 0} icon={<Clock className="h-5 w-5" />} hint="Waiting for the store" />
          <StatCard label="Completed orders" value={data?.completedOrders ?? 0} icon={<CheckCircle2 className="h-5 w-5" />} hint="Delivered to you" />
          <StatCard label="Cancelled orders" value={data?.cancelledOrders ?? 0} icon={<XCircle className="h-5 w-5" />} />
          <StatCard label="Total spent" value={money(data?.totalSpent)} icon={<Wallet className="h-5 w-5" />} hint="Paid orders only" />
        </div>
      )}

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! tilt-card min-w-0 transition duration-500 hover:-translate-y-1 hover:glow-lime xl:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#f2f5dc]">Recent orders</h2>
            <Link href="/dashboard/customer/my-orders" className="inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-sm font-semibold text-[#f2f5dc] transition hover:bg-[#365314]/50 hover:underline">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid gap-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          ) : !data?.recentOrders?.length ? (
            <EmptyState
              title="No orders yet"
              message="Your recent orders will appear here once you place your first grocery order."
              action={<LinkButton href="/shop">Start shopping</LinkButton>}
            />
          ) : (
            <ul className="divide-y divide-[#c9a227]/20 [&>li]:rounded-2xl [&>li]:transition [&>li:hover]:bg-[#365314]/30">
              {data.recentOrders.map((order, i) => (
                <motion.li key={order._id} initial={{ x: -18 }} whileInView={{ x: 0 }} viewport={{ once: true }} transition={{ duration: 0.35, delay: i * 0.06 }} className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f6d365] to-[#a3e635] text-[#0b3d2e] shadow-card">
                    <Package className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-[#f2f5dc]">{order.orderNumber}</p>
                    <p className="flex flex-wrap items-center gap-x-2 text-xs text-[#cfe3b8]">
                      <span className="inline-flex items-center gap-1">
                        <Store className="h-3.5 w-3.5" /> {order.storeName}
                      </span>
                      <span>· {formatDate(order.createdAt)}</span>
                      <span>· {order.items?.length ?? 0} item(s)</span>
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <p className="font-bold text-[#f2f5dc]">{money(order.total)}</p>
                    <div className="flex gap-1.5">
                      {order.paymentStatus.toLowerCase() !== order.status.toLowerCase() && (
                        <Badge>{order.paymentStatus}</Badge>
                      )}
                      <Badge>{order.status}</Badge>
                    </div>
                  </div>
                </motion.li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! tilt-card min-w-0 transition duration-500 hover:-translate-y-1 hover:glow-lime">
          <h2 className="font-display mb-4 text-2xl font-semibold tracking-tight text-[#f2f5dc]">Quick links</h2>
          <ul className="grid gap-3">
            {quickLinks.map((link, i) => (
              <motion.li key={link.href + link.label} initial={{ x: 18 }} whileInView={{ x: 0 }} viewport={{ once: true }} transition={{ duration: 0.35, delay: i * 0.06 }}>
                <Link
                  href={link.href}
                  className="group tilt-card glass-light flex items-center gap-3 rounded-[1.35rem] px-4 py-3.5 transition duration-300 hover:-translate-y-1 hover:border-[#a3e635] hover:glow-lime"
                >
                  <span className="animate-float-y flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0b3d2e] to-[#65a30d] text-[#f6d365] shadow-card transition duration-300 group-hover:scale-110 group-hover:rotate-6">
                    {link.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-[#f2f5dc]">{link.label}</span>
                    <span className="block text-xs text-[#cfe3b8]">{link.text}</span>
                  </span>
                  <ArrowRight className="h-4.5 w-4.5 shrink-0 text-[#f2c230]" />
                </Link>
              </motion.li>
            ))}
          </ul>
          <div className="mt-5 rounded-[1.5rem] bg-gradient-to-br from-[#0B3D2E] to-[#06231B] px-5 py-5 text-[#f5f1d6] ring-1 ring-[#C6A15B]/40">
            <p className="font-display text-lg font-semibold">Free delivery over ৳1,000</p>
            <p className="mt-1 text-xs text-white/85">
              Fill your basket with weekly essentials and skip the ৳60 delivery charge.
            </p>
          </div>
        </Card>
      </div>
    </motion.div>
  );
}
