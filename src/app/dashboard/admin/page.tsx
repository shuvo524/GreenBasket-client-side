"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import {
  BadgeCheck, Banknote, Clock3, Package, ShoppingBag, Store, UserCog, Users,
} from "lucide-react";
import { apiGet } from "@/lib/api";
import { formatDate, money } from "@/lib/format";
import type { Order } from "@/lib/types";
import { Badge, Card, EmptyState, PageHeader, Skeleton, StatCard } from "@/components/ui";

interface AdminStats {
  totalCustomers: number;
  totalStoreManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
  ordersByStatus: { _id: string; count: number }[];
  salesByDay: { _id: string; sales: number; orders: number }[];
  recentOrders: Order[];
}

const PIE_COLORS = ["#39731d", "#f59e0b", "#6db244", "#0ea5e9", "#84cc16", "#16a34a", "#dc2626"];

export default function AdminOverviewPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => apiGet<AdminStats>("/api/admin/stats"),
  });

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Admin overview" subtitle="Loading GreenBasket totals…" />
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
        <PageHeader title="Admin overview" />
        <EmptyState
          title="Could not load admin stats"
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
        title="Admin overview"
        subtitle="Customers, stores, orders and revenue across GreenBasket."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total customers" value={data.totalCustomers} icon={<Users className="h-5 w-5" />} />
        <StatCard label="Store managers" value={data.totalStoreManagers} icon={<UserCog className="h-5 w-5" />} />
        <StatCard label="Total stores" value={data.totalStores} icon={<Store className="h-5 w-5" />} />
        <StatCard label="Total products" value={data.totalProducts} icon={<Package className="h-5 w-5" />} />
        <StatCard label="Total orders" value={data.totalOrders} icon={<ShoppingBag className="h-5 w-5" />} />
        <StatCard label="Pending orders" value={data.pendingOrders} hint="Waiting for stores to act" icon={<Clock3 className="h-5 w-5" />} />
        <StatCard label="Delivered orders" value={data.deliveredOrders} icon={<BadgeCheck className="h-5 w-5" />} />
        <StatCard label="Total revenue" value={money(data.totalRevenue)} hint="From paid orders" icon={<Banknote className="h-5 w-5" />} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <h2 className="font-display text-lg font-semibold text-leaf-900">Sales by day</h2>
          <p className="mb-4 text-sm text-stone-500">Daily sales value across all stores.</p>
          {salesData.length === 0 ? (
            <p className="flex h-[280px] items-center justify-center text-center text-sm text-stone-400">
              No sales yet — the chart will appear after the first orders.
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
          <p className="mb-4 text-sm text-stone-500">All orders, grouped by their current status.</p>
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

      {salesData.length > 0 && (
        <Card className="mt-4">
          <h2 className="font-display text-lg font-semibold text-leaf-900">Orders per day</h2>
          <p className="mb-4 text-sm text-stone-500">How many orders were placed each day.</p>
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

      <Card className="mt-4">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-leaf-900">Recent orders</h2>
          <Link href="/dashboard/admin/transactions" className="text-sm font-semibold text-leaf-700 hover:underline">
            View transactions
          </Link>
        </div>
        {data.recentOrders.length === 0 ? (
          <p className="py-8 text-center text-sm text-stone-400">
            No orders yet. New orders from every store will show up here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-leaf-100 text-xs tracking-wide text-stone-400 uppercase">
                  <th className="py-2 pr-4 font-semibold">Order</th>
                  <th className="py-2 pr-4 font-semibold">Customer</th>
                  <th className="py-2 pr-4 font-semibold">Store</th>
                  <th className="py-2 pr-4 font-semibold">Date</th>
                  <th className="py-2 pr-4 font-semibold">Total</th>
                  <th className="py-2 pr-4 font-semibold">Payment</th>
                  <th className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((order) => (
                  <tr key={order._id} className="border-b border-stone-100 last:border-0">
                    <td className="py-3 pr-4 font-semibold text-leaf-800">{order.orderNumber}</td>
                    <td className="py-3 pr-4">{order.customerName}</td>
                    <td className="py-3 pr-4 text-stone-600">{order.storeName}</td>
                    <td className="py-3 pr-4 text-stone-500">{formatDate(order.createdAt)}</td>
                    <td className="py-3 pr-4 font-semibold">{money(order.total)}</td>
                    <td className="py-3 pr-4"><Badge tone={order.paymentStatus}>{order.paymentStatus}</Badge></td>
                    <td className="py-3"><Badge>{order.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
