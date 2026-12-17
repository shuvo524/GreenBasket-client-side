"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiGet, apiPatch } from "@/lib/api";
import { formatDateTime, money } from "@/lib/format";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/types";
import { Badge, Card, EmptyState, LoadingBlock, PageHeader } from "@/components/ui";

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
    <div>
      <PageHeader
        title="Manage orders"
        subtitle="Confirm, prepare and deliver orders placed at your store."
      />

      <div className="mb-5 flex flex-wrap gap-2">
        {["All", ...ORDER_STATUSES].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              filter === status
                ? "bg-leaf-600 text-white shadow-sm"
                : "border border-leaf-200 bg-white text-leaf-800 hover:bg-leaf-50"
            }`}
          >
            {status} ({countFor(status)})
          </button>
        ))}
      </div>

      {ordersQuery.isLoading ? (
        <LoadingBlock label="Loading orders…" />
      ) : ordersQuery.isError ? (
        <EmptyState
          title="Could not load orders"
          message={ordersQuery.error instanceof Error ? ordersQuery.error.message : "Please try again in a moment."}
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
          {visible.map((order) => {
            const closed = order.status === "Delivered" || order.status === "Cancelled";
            return (
              <Card key={order._id} className="!p-0">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-leaf-100 px-5 py-4">
                  <div>
                    <p className="font-display text-lg font-semibold text-leaf-900">
                      {order.orderNumber}
                    </p>
                    <p className="text-sm text-stone-500">
                      {order.customerName} · {order.phone}
                    </p>
                    <p className="text-xs text-stone-400">{formatDateTime(order.createdAt)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{order.status}</Badge>
                    <Badge tone={order.paymentStatus}>
                      {order.paymentMethod} · {order.paymentStatus}
                    </Badge>
                  </div>
                </div>

                <div className="grid gap-4 px-5 py-4 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div>
                    <ul className="space-y-1 text-sm text-stone-600">
                      {order.items.map((item) => (
                        <li key={item.productId} className="flex flex-wrap justify-between gap-2">
                          <span>
                            {item.name} <span className="text-stone-400">({item.unit}) × {item.qty}</span>
                          </span>
                          <span className="font-medium text-stone-800">{money(item.price * item.qty)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 space-y-0.5 border-t border-dashed border-stone-200 pt-2 text-sm text-stone-500">
                      <p className="flex justify-between"><span>Subtotal</span><span>{money(order.subtotal)}</span></p>
                      {order.discount > 0 && (
                        <p className="flex justify-between text-leaf-700">
                          <span>Coupon discount{order.couponCode ? ` (${order.couponCode})` : ""}</span>
                          <span>−{money(order.discount)}</span>
                        </p>
                      )}
                      <p className="flex justify-between">
                        <span>Delivery charge</span>
                        <span>{order.deliveryCharge === 0 ? "Free" : money(order.deliveryCharge)}</span>
                      </p>
                      <p className="flex justify-between text-base font-bold text-leaf-900">
                        <span>Total</span><span>{money(order.total)}</span>
                      </p>
                    </div>
                    {order.address && (
                      <p className="mt-2 text-xs text-stone-400">Deliver to: {order.address}</p>
                    )}
                  </div>

                  <div className="min-w-52">
                    <label className="mb-1.5 block text-sm font-medium text-stone-700">
                      Update status
                    </label>
                    <select
                      value={order.status}
                      disabled={closed || updateStatus.isPending}
                      onChange={(e) => {
                        const status = e.target.value as OrderStatus;
                        if (status === "Cancelled" &&
                          !window.confirm(`Cancel order ${order.orderNumber}? The items will go back into stock.`)) {
                          return;
                        }
                        updateStatus.mutate({ id: order._id, status });
                      }}
                      className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-leaf-500 focus:ring-2 focus:ring-leaf-200 disabled:bg-stone-100 disabled:text-stone-400"
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                    {closed && (
                      <p className="mt-1.5 text-xs text-stone-400">
                        {order.status} orders can no longer be changed.
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
