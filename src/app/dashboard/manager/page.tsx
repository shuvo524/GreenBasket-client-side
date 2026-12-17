"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import {
  AlertTriangle, BadgeCheck, Banknote, Boxes, Clock3, Package,
  PackageX, ShoppingBag, Store,
} from "lucide-react";
import { apiGet } from "@/lib/api";
import { formatDate, money } from "@/lib/format";
import type { Order } from "@/lib/types";
import { Badge, Card, EmptyState, LinkButton, PageHeader, Skeleton, StatCard } from "@/components/ui";

interface ManagerStats {
  hasStore: boolean;
  totalProducts: number;
  availableProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSales: number;
  ordersByStatus: { _id: string; count: number }[];
  salesByDay: { _id: string; sales: number; orders: number }[];
  recentOrders: Order[];
}

const PIE_COLORS = ["#39731d", "#f59e0b", "#6db244", "#0ea5e9", "#84cc16", "#16a34a", "#dc2626"];

export default function ManagerOverviewPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["manager-stats"],
    queryFn: () => apiGet<ManagerStats>("/api/manager/stats"),
  });

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Store overview" subtitle="Loading your store performance…" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-5">
          <Skeleton className="h-80 lg:col-span-3" />
          <Skeleton className="h-80 lg:col-span-2" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div>
        <PageHeader title="Store overview" />
        <EmptyState
          title="Could not load your store stats"
          message={error instanceof Error ? error.message : "Please try again in a moment."}
        />
      </div>
    );
  }

  const salesData = data.salesByDay.map((d) => ({
    day: formatDate(d._id),
    sales: d.sales,
    orders: d.orders,
  }));
  const statusData = data.ordersByStatus.map((s) => ({ name: s._id, value: s.count }));

  return (
    <div>
      <PageHeader
        title="Store overview"
        subtitle="Your products, orders and sales at a glance."
        action={data.hasStore ? <LinkButton href="/dashboard/manager/add-product">Add product</LinkButton> : undefined}
      />

      {!data.hasStore && (
        <div className="mb-6 flex flex-col items-start gap-4 rounded-3xl bg-leaf-600 p-6 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <Store className="h-6 w-6" />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold">Create your store to start selling</h2>
              <p className="mt-1 max-w-xl text-sm text-leaf-50">
                You do not have a store yet. Create one first — then you can add products,
                receive orders and track your sales here.
              </p>
            </div>
          </div>
          <LinkButton href="/dashboard/manager/my-store" variant="white" className="shrink-0">
            Create my store
          </LinkButton>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total products" value={data.totalProducts} icon={<Package className="h-5 w-5" />} />
        <StatCard label="Available products" value={data.availableProducts} hint="In stock right now" icon={<Boxes className="h-5 w-5" />} />
        <StatCard label="Low stock" value={data.lowStockProducts} hint="5 or fewer left" icon={<AlertTriangle className="h-5 w-5" />} />
        <StatCard label="Out of stock" value={data.outOfStockProducts} icon={<PackageX className="h-5 w-5" />} />
        <StatCard label="Total orders" value={data.totalOrders} icon={<ShoppingBag className="h-5 w-5" />} />
        <StatCard label="Pending orders" value={data.pendingOrders} hint="Waiting for your action" icon={<Clock3 className="h-5 w-5" />} />
        <StatCard label="Completed orders" value={data.completedOrders} hint="Delivered to customers" icon={<BadgeCheck className="h-5 w-5" />} />
        <StatCard label="Total sales" value={money(data.totalSales)} hint="Paid or delivered orders" icon={<Banknote className="h-5 w-5" />} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <h2 className="font-display text-lg font-semibold text-leaf-900">Sales by day</h2>
          <p className="mb-4 text-sm text-stone-500">Daily sales value from your store orders.</p>
          {salesData.length === 0 ? (
            <p className="flex h-[280px] items-center justify-center text-center text-sm text-stone-400">
              No sales yet — your daily sales chart will appear after your first orders.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={salesData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `৳${v}`} width={64} />
                <Tooltip formatter={(value) => [money(Number(value ?? 0)), "Sales"]} />
                <Area type="monotone" dataKey="sales" stroke="#39731d" fill="#c2e2a8" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="font-display text-lg font-semibold text-leaf-900">Orders by status</h2>
          <p className="mb-4 text-sm text-stone-500">Where your orders are in the journey.</p>
          {statusData.length === 0 ? (
            <p className="flex h-[280px] items-center justify-center text-center text-sm text-stone-400">
              No orders yet.
            </p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Tooltip />
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={88} paddingAngle={2}>
                    {statusData.map((entry, i) => (
                      <Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <ul className="mt-2 space-y-1.5">
                {statusData.map((entry, i) => (
                  <li key={entry.name} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-stone-600">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      {entry.name}
                    </span>
                    <span className="font-semibold text-leaf-900">{entry.value}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>

      <Card className="mt-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-leaf-900">Recent orders</h2>
          <Link href="/dashboard/manager/manage-orders" className="text-sm font-semibold text-leaf-700 hover:underline">
            Manage orders
          </Link>
        </div>
        {data.recentOrders.length === 0 ? (
          <p className="py-8 text-center text-sm text-stone-400">
            No orders yet. When customers order from your store, they will show up here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-leaf-100 text-xs tracking-wide text-stone-400 uppercase">
                  <th className="py-2 pr-4 font-semibold">Order</th>
                  <th className="py-2 pr-4 font-semibold">Customer</th>
                  <th className="py-2 pr-4 font-semibold">Date</th>
                  <th className="py-2 pr-4 font-semibold">Items</th>
                  <th className="py-2 pr-4 font-semibold">Total</th>
                  <th className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((order) => (
                  <tr key={order._id} className="border-b border-stone-100 last:border-0">
                    <td className="py-3 pr-4 font-semibold text-leaf-800">{order.orderNumber}</td>
                    <td className="py-3 pr-4">{order.customerName}</td>
                    <td className="py-3 pr-4 text-stone-500">{formatDate(order.createdAt)}</td>
                    <td className="py-3 pr-4">{order.items?.reduce((sum, i) => sum + i.qty, 0) ?? 0}</td>
                    <td className="py-3 pr-4 font-semibold">{money(order.total)}</td>
                    <td className="py-3"><Badge>{order.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {salesData.length > 0 && (
        <Card className="mt-4">
          <h2 className="font-display text-lg font-semibold text-leaf-900">Orders per day</h2>
          <p className="mb-4 text-sm text-stone-500">How many orders came in each day.</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={salesData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} width={40} />
              <Tooltip />
              <Bar dataKey="orders" name="Orders" fill="#6db244" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}
    </div>
  );
}
