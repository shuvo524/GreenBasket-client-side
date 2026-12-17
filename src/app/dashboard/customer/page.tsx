"use client";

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

  const firstName = user?.name?.split(" ")[0];

  return (
    <div>
      <PageHeader
        title={firstName ? `Hello, ${firstName}` : "Customer Overview"}
        subtitle="Your orders, spending and recent grocery runs at a glance."
        action={<LinkButton href="/shop">Shop now <ArrowRight className="h-4.5 w-4.5" /></LinkButton>}
      />

      {isError && (
        <p className="mb-6 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error instanceof Error ? error.message : "Could not load your overview."}
        </p>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <StatCard label="Total orders" value={data?.totalOrders ?? 0} icon={<Package className="h-5 w-5" />} />
          <StatCard label="Pending orders" value={data?.pendingOrders ?? 0} icon={<Clock className="h-5 w-5" />} hint="Waiting for the store" />
          <StatCard label="Completed orders" value={data?.completedOrders ?? 0} icon={<CheckCircle2 className="h-5 w-5" />} hint="Delivered to you" />
          <StatCard label="Cancelled orders" value={data?.cancelledOrders ?? 0} icon={<XCircle className="h-5 w-5" />} />
          <StatCard label="Total spent" value={money(data?.totalSpent)} icon={<Wallet className="h-5 w-5" />} hint="Paid orders only" />
        </div>
      )}

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-leaf-900">Recent orders</h2>
            <Link href="/dashboard/customer/my-orders" className="inline-flex items-center gap-1 text-sm font-semibold text-leaf-700 hover:underline">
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
            <ul className="divide-y divide-leaf-100">
              {data.recentOrders.map((order) => (
                <li key={order._id} className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-leaf-50 text-leaf-600">
                    <Package className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-leaf-900">{order.orderNumber}</p>
                    <p className="flex flex-wrap items-center gap-x-2 text-xs text-stone-500">
                      <span className="inline-flex items-center gap-1">
                        <Store className="h-3.5 w-3.5" /> {order.storeName}
                      </span>
                      <span>· {formatDate(order.createdAt)}</span>
                      <span>· {order.items?.length ?? 0} item(s)</span>
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <p className="font-bold text-leaf-800">{money(order.total)}</p>
                    <div className="flex gap-1.5">
                      <Badge>{order.paymentStatus}</Badge>
                      <Badge>{order.status}</Badge>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <h2 className="font-display mb-4 text-xl font-semibold text-leaf-900">Quick links</h2>
          <ul className="grid gap-3">
            {quickLinks.map((link) => (
              <li key={link.href + link.label}>
                <Link
                  href={link.href}
                  className="flex items-center gap-3 rounded-2xl border border-leaf-100 bg-leaf-50/60 px-4 py-3 transition hover:border-leaf-300 hover:bg-leaf-50"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-leaf-600 shadow-sm">
                    {link.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-leaf-900">{link.label}</span>
                    <span className="block text-xs text-stone-500">{link.text}</span>
                  </span>
                  <ArrowRight className="h-4.5 w-4.5 shrink-0 text-leaf-600" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 rounded-2xl bg-leaf-600 px-4 py-4 text-white">
            <p className="font-display text-lg font-semibold">Free delivery over ৳1,000</p>
            <p className="mt-1 text-xs text-white/85">
              Fill your basket with weekly essentials and skip the ৳60 delivery charge.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
