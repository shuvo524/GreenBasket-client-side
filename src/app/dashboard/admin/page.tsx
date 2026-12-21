"use client";

import { motion } from "motion/react";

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

const PIE_COLORS = ["#0b3d2e", "#e3b341", "#a3e635", "#10b981", "#f6d365", "#65a30d", "#9a7b14"];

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
        <div className="mt-4 grid gap-4 xl:grid-cols-5">
          <Skeleton className="h-80 xl:col-span-3" />
          <Skeleton className="h-80 xl:col-span-2" />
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
    <motion.div
      initial={{ y: 20, scale: 0.995 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className="min-w-0"
    >
      <PageHeader
        title="Admin overview"
        subtitle="Customers, stores, orders and revenue across GreenBasket."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 [&>*]:bg-gradient-to-br! [&>*:nth-child(odd)]:from-[#cfe3b8]! [&>*:nth-child(odd)]:via-[#14503a]! [&>*:nth-child(odd)]:to-[#1a6b4a]! [&>*:nth-child(even)]:from-[#0d4a34]! [&>*:nth-child(even)]:via-[#14503a]! [&>*:nth-child(even)]:to-[#1a6b4a]! [&>*]:border-[#c9a227]/50!">
        <StatCard label="Total customers" value={data.totalCustomers} icon={<Users className="h-5 w-5" />} />
        <StatCard label="Store managers" value={data.totalStoreManagers} icon={<UserCog className="h-5 w-5" />} />
        <StatCard label="Total stores" value={data.totalStores} icon={<Store className="h-5 w-5" />} />
        <StatCard label="Total products" value={data.totalProducts} icon={<Package className="h-5 w-5" />} />
        <StatCard label="Total orders" value={data.totalOrders} icon={<ShoppingBag className="h-5 w-5" />} />
        <StatCard label="Pending orders" value={data.pendingOrders} hint="Waiting for stores to act" icon={<Clock3 className="h-5 w-5" />} />
        <StatCard label="Delivered orders" value={data.deliveredOrders} icon={<BadgeCheck className="h-5 w-5" />} />
        <StatCard label="Total revenue" value={money(data.totalRevenue)} hint="From paid orders" icon={<Banknote className="h-5 w-5" />} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-5">
        <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! tilt-card min-w-0 overflow-hidden transition duration-500 hover:-translate-y-1 hover:glow-lime xl:col-span-3">
          <h2 className="font-display text-xl font-semibold tracking-tight text-[#f2f5dc]">Sales by day</h2>
          <p className="mb-4 text-sm text-[#cfe3b8]">Daily paid sales across all stores (Asia/Dhaka days), matching total revenue.</p>
          {salesData.length === 0 ? (
            <p className="flex h-[280px] items-center justify-center text-center text-sm text-[#b9d99a]">
              No sales yet — the chart will appear after the first orders.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={salesData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#c9a227" strokeOpacity={0.25} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#b9d99a" }} interval="preserveStartEnd" minTickGap={28} />
                <YAxis tick={{ fontSize: 12, fill: "#b9d99a" }} tickFormatter={(v: number) => `৳${v}`} width={52} />
                <Tooltip formatter={(value) => [money(Number(value ?? 0)), "Sales"]} contentStyle={{ background: "linear-gradient(135deg,#14503a,#0d4a34)", border: "1px solid rgba(201,162,39,0.55)", borderRadius: 14, color: "#f2f5dc", boxShadow: "0 18px 40px -18px rgba(6,35,27,0.45)" }} cursor={{ fill: "rgba(163,230,53,0.18)", stroke: "rgba(201,162,39,0.4)" }} />
                <defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a3e635" stopOpacity={0.65} /><stop offset="55%" stopColor="#e3b341" stopOpacity={0.35} /><stop offset="100%" stopColor="#0b3d2e" stopOpacity={0.05} /></linearGradient></defs>
                <Area type="monotone" dataKey="sales" stroke="#65a30d" fill="url(#salesFill)" strokeWidth={3} dot={{ r: 3, fill: "#e3b341", stroke: "#0b3d2e" }} activeDot={{ r: 6, fill: "#a3e635", stroke: "#0b3d2e" }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! tilt-card min-w-0 overflow-hidden transition duration-500 hover:-translate-y-1 hover:glow-lime xl:col-span-2">
          <h2 className="font-display text-xl font-semibold tracking-tight text-[#f2f5dc]">Orders by status</h2>
          <p className="mb-4 text-sm text-[#cfe3b8]">All orders, grouped by their current status.</p>
          {statusData.length === 0 ? (
            <p className="flex h-[280px] items-center justify-center text-center text-sm text-[#b9d99a]">
              No orders yet.
            </p>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Tooltip contentStyle={{ background: "linear-gradient(135deg,#14503a,#0d4a34)", border: "1px solid rgba(201,162,39,0.55)", borderRadius: 14, color: "#f2f5dc", boxShadow: "0 18px 40px -18px rgba(6,35,27,0.45)" }} />
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={88} paddingAngle={3} cornerRadius={6} stroke="#0d4a34" strokeWidth={2}>
                    {statusData.map((entry, i) => (
                      <Cell key={entry.name} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <ul className="mt-2 space-y-1.5">
                {statusData.map((entry, i) => (
                  <li key={entry.name} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-[#cfe3b8]">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                      {entry.name}
                    </span>
                    <span className="font-semibold text-[#f2f5dc]">{entry.value}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>

      {salesData.length > 0 && (
        <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! tilt-card mt-4 min-w-0 overflow-hidden transition duration-500 hover:-translate-y-1 hover:glow-lime">
          <h2 className="font-display text-xl font-semibold tracking-tight text-[#f2f5dc]">Paid orders per day</h2>
          <p className="mb-4 text-sm text-[#cfe3b8]">How many paid orders landed each day.</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={salesData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#c9a227" strokeOpacity={0.25} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#b9d99a" }} interval="preserveStartEnd" minTickGap={28} />
              <YAxis tick={{ fontSize: 12, fill: "#b9d99a" }} allowDecimals={false} width={40} />
              <Tooltip contentStyle={{ background: "linear-gradient(135deg,#14503a,#0d4a34)", border: "1px solid rgba(201,162,39,0.55)", borderRadius: 14, color: "#f2f5dc", boxShadow: "0 18px 40px -18px rgba(6,35,27,0.45)" }} cursor={{ fill: "rgba(163,230,53,0.18)", stroke: "rgba(201,162,39,0.4)" }} />
              <defs><linearGradient id="ordersFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a3e635" /><stop offset="55%" stopColor="#10b981" /><stop offset="100%" stopColor="#0b3d2e" /></linearGradient></defs>
              <Bar dataKey="orders" name="Orders" fill="url(#ordersFill)" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! tilt-card mt-4 min-w-0 overflow-hidden transition duration-500 hover:-translate-y-1 hover:glow-lime">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold tracking-tight text-[#f2f5dc]">Recent orders</h2>
          <Link href="/dashboard/admin/transactions" className="inline-flex min-h-11 items-center rounded-full px-2 text-sm font-semibold text-[#f2f5dc] transition hover:bg-[#365314]/50 hover:underline">
            View transactions
          </Link>
        </div>
        {data.recentOrders.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#b9d99a]">
            No orders yet. New orders from every store will show up here.
          </p>
        ) : (
          <div tabIndex={0} aria-label="Scrollable table" className="glass-light ring-1 ring-[#c9a227]/40 max-w-full overflow-x-auto overscroll-x-contain rounded-[1.5rem] p-1 pb-2 [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#c9a227]/70 [&_tbody_tr]:transition [&_tbody_tr:hover]:bg-[#365314]/40 [&_thead_th]:bg-gradient-to-r [&_thead_th]:from-[#0d4a34] [&_thead_th]:via-[#14503a] [&_thead_th]:to-[#65a30d]/70">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#c9a227]/35 bg-[#0d4a34] text-[11px] tracking-[0.16em] text-[#f2c230] uppercase">
                  <th scope="col" className="py-2 pr-4 font-semibold">Order</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Customer</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Store</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Date</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Total</th>
                  <th scope="col" className="py-2 pr-4 font-semibold">Payment</th>
                  <th scope="col" className="py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((order) => (
                  <tr key={order._id} className="border-b border-[#c9a227]/20 transition-colors last:border-0 hover:bg-[#0d4a34]/80">
                    <td className="py-3 pr-4 font-semibold text-[#f2f5dc]">{order.orderNumber}</td>
                    <td className="py-3 pr-4">{order.customerName}</td>
                    <td className="py-3 pr-4 text-[#cfe3b8]">{order.storeName}</td>
                    <td className="py-3 pr-4 text-[#cfe3b8]">{formatDate(order.createdAt)}</td>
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
    </motion.div>
  );
}
