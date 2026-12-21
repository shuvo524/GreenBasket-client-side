"use client";

import { motion } from "motion/react";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiGet, apiPatch } from "@/lib/api";
import { formatDateTime, money } from "@/lib/format";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/types";
import { Badge, Card, EmptyState, ErrorState, PageHeader, Skeleton } from "@/components/ui";

/** Forward-only flow; Cancelled is reachable until dispatch. */
const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Processing", "Cancelled"],
  Processing: ["Ready for Delivery", "Cancelled"],
  "Ready for Delivery": ["Out for Delivery", "Cancelled"],
  "Out for Delivery": ["Delivered"],
  Delivered: [],
  Cancelled: [],
};

export default function ManageOrdersPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<string>("All");

  const ordersQuery = useQuery({
    queryKey: ["manager-orders"],
    queryFn: () => apiGet<Order[]>("/api/manager/orders"),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      apiPatch<Order>(`/api/manager/orders/${id}/status`, { status }),
    onSuccess: (order) => {
      toast.success(`Order ${order.orderNumber} is now ${order.status}`);
      qc.invalidateQueries({ queryKey: ["manager-orders"] });
      qc.invalidateQueries({ queryKey: ["manager-stats"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not update order"),
  });

  const orders = ordersQuery.data ?? [];
  const visible = filter === "All" ? orders : orders.filter((o) => o.status === filter);
  const countFor = (status: string) =>
    status === "All" ? orders.length : orders.filter((o) => o.status === status).length;

  return (
    <motion.div
      initial={{ y: 20, scale: 0.995 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className="min-w-0"
    >
      <PageHeader
        title="Manage orders"
        subtitle="Confirm, prepare and deliver orders placed at your store."
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {["All", ...ORDER_STATUSES].map((status) => (
          <button type="button"
            key={status}
            aria-pressed={filter === status}
            onClick={() => setFilter(status)}
            className={`min-h-11 rounded-full px-4 py-2.5 text-sm font-semibold transition duration-300 hover:-translate-y-0.5 active:scale-95 ${
              filter === status
                ? "btn-shine relative overflow-hidden bg-gradient-to-r from-[#14503A] via-[#1A6B4A] to-[#2F7D5A] bg-[length:180%_auto] text-[#F7EBC8] shadow-[0_12px_28px_-12px_rgba(20,80,58,0.65),inset_0_1px_0_rgba(255,255,255,0.25)] ring-1 ring-[#C6A15B]/60 hover:bg-right"
                : "glass-light text-[#f2f5dc] hover:-translate-y-0.5 hover:border-[#a3e635] hover:glow-lime"
            }`}
          >
            {status} ({countFor(status)})
          </button>
        ))}
      </div>

      {ordersQuery.isLoading ? (
        <div className="grid gap-4" role="status" aria-label="Loading orders">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-52" />)}</div>
      ) : ordersQuery.isError ? (
        <ErrorState
          title="Could not load orders"
          message={ordersQuery.error instanceof Error ? ordersQuery.error.message : "Please try again in a moment."}
          onRetry={() => ordersQuery.refetch()}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title={filter === "All" ? "No orders yet" : `No ${filter.toLowerCase()} orders`}
          message={
            filter === "All"
              ? "When customers order from your store, their orders will appear here for you to manage."
              : "Try a different status filter to see other orders."
          }
        />
      ) : (
        <div className="space-y-4">
          {visible.map((order, i) => {
            const closed = order.status === "Delivered" || order.status === "Cancelled";
            return (
              <motion.div key={order._id} initial={{ y: 24 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.4, delay: Math.min(i, 3) * 0.06 }} className="min-w-0">
              <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! tilt-card overflow-hidden p-0! transition duration-300 hover:-translate-y-1 hover:glow-lime">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#c9a227]/20 px-5 py-4">
                  <div>
                    <p className="font-display text-xl font-semibold tracking-tight text-[#f2f5dc]">
                      {order.orderNumber}
                    </p>
                    <p className="text-sm text-[#cfe3b8]">
                      {order.customerName} · {order.phone}
                    </p>
                    {order.storeName && (
                      <p className="text-xs font-semibold text-[#a3e635]">{order.storeName}</p>
                    )}
                    <p className="text-xs text-[#b9d99a]">{formatDateTime(order.createdAt)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{order.status}</Badge>
                    <Badge tone={order.paymentStatus}>
                      {order.paymentMethod} · {order.paymentStatus}
                    </Badge>
                  </div>
                </div>

                <div className="grid gap-4 px-4 py-4 min-[420px]:px-5 xl:grid-cols-[1fr_auto] xl:items-center">
                  <div>
                    <ul className="space-y-1 text-sm text-[#cfe3b8]">
                      {order.items.map((item) => (
                        <li key={item.productId} className="flex flex-wrap justify-between gap-2">
                          <span>
                            {item.name} <span className="text-[#b9d99a]">({item.unit}) × {item.qty}</span>
                          </span>
                          <span className="font-medium text-[#f2f5dc]">{money(item.price * item.qty)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 space-y-0.5 border-t border-dashed border-[#c9a227]/25 pt-2 text-sm text-[#cfe3b8]">
                      <p className="flex justify-between"><span>Subtotal</span><span>{money(order.subtotal)}</span></p>
                      {order.discount > 0 && (
                        <p className="flex justify-between text-[#f2f5dc]">
                          <span>Coupon discount{order.couponCode ? ` (${order.couponCode})` : ""}</span>
                          <span>−{money(order.discount)}</span>
                        </p>
                      )}
                      <p className="flex justify-between">
                        <span>Delivery charge</span>
                        <span>{order.deliveryCharge === 0 ? "Free" : money(order.deliveryCharge)}</span>
                      </p>
                      <p className="flex justify-between text-base font-bold text-[#f2f5dc]">
                        <span>Total</span><span>{money(order.total)}</span>
                      </p>
                    </div>
                    {order.address && (
                      <p className="mt-2 text-xs text-[#b9d99a]">Deliver to: {order.address}</p>
                    )}
                  </div>

                  <div className="w-full min-w-0 xl:min-w-52">
                    <span className="mb-1.5 block text-sm font-medium text-[#cfe3b8]">
                      Update status
                    </span>
                    <select
                      aria-label={`Update status for order ${order.orderNumber}`}
                      value={order.status}
                      disabled={closed || updateStatus.isPending}
                      onChange={(e) => {
                        const status = e.target.value as OrderStatus;
                        if (status === order.status) return;
                        updateStatus.mutate({ id: order._id, status });
                      }}
                      className="min-h-12 w-full rounded-xl border border-[#c9a227]/40 bg-[#0d4a34]/85 px-4 py-3 text-sm outline-none transition focus:border-[#a3e635] focus:ring-4 focus:ring-[#a3e635]/30 disabled:bg-[#0d4a34] disabled:text-[#b9d99a]"
                    >
                      <option value={order.status}>{order.status} (current)</option>
                      {NEXT_STATUSES[order.status].map((status) => (
                        <option key={status} value={status}>Move to {status}</option>
                      ))}
                    </select>
                    {closed ? (
                      <p className="mt-1.5 text-xs text-[#b9d99a]">
                        {order.status} orders can no longer be changed.
                      </p>
                    ) : (
                      <p className="mt-1.5 text-xs text-[#b9d99a]">
                        Next: {NEXT_STATUSES[order.status].join(" or ")}
                      </p>
                    )}
                  </div>
                </div>
              </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
