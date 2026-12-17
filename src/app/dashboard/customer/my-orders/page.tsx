"use client";

import Image from "next/image";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Banknote, ChevronDown, CreditCard, Loader2, MapPin, Package, Phone, ShoppingBasket, Store, XCircle } from "lucide-react";
import { toast } from "sonner";
import { apiGet, apiPatch } from "@/lib/api";
import { formatDateTime, money } from "@/lib/format";
import { ORDER_STATUSES, type Order } from "@/lib/types";
import { Badge, Button, Card, EmptyState, LinkButton, Modal, PageHeader, Skeleton } from "@/components/ui";

const PROGRESS_STEPS = ORDER_STATUSES.filter((s) => s !== "Cancelled");

function StatusProgress({ order }: { order: Order }) {
  if (order.status === "Cancelled") {
    return (
      <p className="flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700">
        <XCircle className="h-4.5 w-4.5" /> This order was cancelled. Any reserved stock has been returned to the store.
      </p>
    );
  }
  const current = PROGRESS_STEPS.indexOf(order.status);
  return (
    <div>
      <div className="flex items-center">
        {PROGRESS_STEPS.map((step, i) => (
          <div key={step} className={`flex items-center ${i < PROGRESS_STEPS.length - 1 ? "flex-1" : ""}`}>
            <span
              title={step}
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                i <= current ? "bg-leaf-600 text-white" : "bg-stone-200 text-stone-500"
              }`}
            >
              {i + 1}
            </span>
            {i < PROGRESS_STEPS.length - 1 && (
              <span className={`mx-1 h-1 flex-1 rounded-full ${i < current ? "bg-leaf-600" : "bg-stone-200"}`} />
            )}
          </div>
        ))}
      </div>
      <div className="mt-2 hidden justify-between text-[10px] font-medium text-stone-500 md:flex">
        {PROGRESS_STEPS.map((step, i) => (
          <span key={step} className={i === current ? "font-bold text-leaf-700" : ""}>
            {step}
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-stone-500 md:hidden">
        Step {current + 1} of {PROGRESS_STEPS.length}: <strong className="text-leaf-700">{order.status}</strong>
      </p>
    </div>
  );
}

function OrderCard({ order, onCancel }: { order: Order; onCancel: (order: Order) => void }) {
  const [expanded, setExpanded] = useState(false);
  const itemCount = order.items.reduce((sum, i) => sum + i.qty, 0);
  const summary = order.items
    .slice(0, 3)
    .map((i) => `${i.name} ×${i.qty}`)
    .join(", ");

  return (
    <Card>
      <div className="flex flex-wrap items-start gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-leaf-50 text-leaf-600">
          <Package className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-display text-lg font-semibold text-leaf-900">{order.orderNumber}</span>
            <Badge>{order.status}</Badge>
            <Badge>{order.paymentStatus}</Badge>
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-stone-500">
            <span className="inline-flex items-center gap-1">
              <Store className="h-3.5 w-3.5" /> {order.storeName}
            </span>
            <span>· {formatDateTime(order.createdAt)}</span>
            <span>· {itemCount} item(s)</span>
          </p>
          <p className="mt-1 line-clamp-1 text-sm text-stone-600">
            {summary}
            {order.items.length > 3 ? ` and ${order.items.length - 3} more` : ""}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-leaf-900">{money(order.total)}</p>
          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-stone-500">
            {order.paymentMethod === "Stripe" ? (
              <>
                <CreditCard className="h-3.5 w-3.5" /> Paid online
              </>
            ) : (
              <>
                <Banknote className="h-3.5 w-3.5" /> Cash on Delivery
              </>
            )}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <StatusProgress order={order} />
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <Button variant="outline" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded}>
          {expanded ? "Hide details" : "View items & details"}
          <ChevronDown className={`h-4.5 w-4.5 transition ${expanded ? "rotate-180" : ""}`} />
        </Button>
        {order.status === "Pending" && (
          <Button variant="danger" onClick={() => onCancel(order)}>
            <XCircle className="h-4.5 w-4.5" /> Cancel order
          </Button>
        )}
      </div>

      {expanded && (
        <div className="mt-5 grid gap-5 border-t border-dashed border-leaf-200 pt-5 lg:grid-cols-2">
          <ul className="grid content-start gap-3">
            {order.items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3">
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-leaf-50">
                  <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-stone-800">{item.name}</span>
                  <span className="block text-xs text-stone-500">
                    {money(item.price)} × {item.qty} ({item.unit})
                  </span>
                </span>
                <span className="text-sm font-bold text-leaf-900">{money(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="grid content-start gap-3 text-sm">
            <p className="flex items-start gap-2 text-stone-600">
              <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-leaf-600" />
              <span>
                <strong className="text-stone-800">{order.customerName}</strong>
                <br />
                {order.address}
              </span>
            </p>
            <p className="flex items-center gap-2 text-stone-600">
              <Phone className="h-4.5 w-4.5 shrink-0 text-leaf-600" /> {order.phone}
            </p>
            <dl className="grid gap-1.5 rounded-2xl bg-leaf-50 px-4 py-3">
              <div className="flex justify-between">
                <dt className="text-stone-500">Subtotal</dt>
                <dd className="font-semibold">{money(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</dt>
                  <dd className="font-semibold">−{money(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-stone-500">Delivery charge</dt>
                <dd className="font-semibold">{order.deliveryCharge === 0 ? "FREE" : money(order.deliveryCharge)}</dd>
              </div>
              <div className="flex justify-between border-t border-leaf-200 pt-1.5">
                <dt className="font-semibold text-stone-700">Total</dt>
                <dd className="font-bold text-leaf-900">{money(order.total)}</dd>
              </div>
              {order.transactionId && (
                <div className="flex justify-between gap-3">
                  <dt className="text-stone-500">Transaction</dt>
                  <dd className="truncate font-mono text-xs">{order.transactionId}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      )}
    </Card>
  );
}

export default function MyOrdersPage() {
  const qc = useQueryClient();
  const [toCancel, setToCancel] = useState<Order | null>(null);

  const { data: orders, isLoading, isError, error } = useQuery({
    queryKey: ["my-orders"],
    queryFn: () => apiGet<Order[]>("/api/orders/my"),
  });

  const cancelOrder = useMutation({
    mutationFn: (id: string) => apiPatch<Order>(`/api/orders/${id}/cancel`),
    onSuccess: (order) => {
      toast.success(`Order ${order.orderNumber} cancelled.`);
      setToCancel(null);
      qc.invalidateQueries({ queryKey: ["my-orders"] });
      qc.invalidateQueries({ queryKey: ["customer-stats"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not cancel this order"),
  });

  return (
    <div>
      <PageHeader
        title="My Orders"
        subtitle="Track every grocery order from confirmation to your doorstep."
        action={
          <LinkButton href="/shop" variant="outline">
            <ShoppingBasket className="h-4.5 w-4.5" /> Shop more
          </LinkButton>
        }
      />

      {isError && (
        <p className="mb-6 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error instanceof Error ? error.message : "Could not load your orders."}
        </p>
      )}

      {isLoading ? (
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : !orders?.length ? (
        <EmptyState
          title="No orders yet"
          message="When you place your first grocery order it will appear here with live delivery status."
          action={
            <LinkButton href="/shop">
              <ShoppingBasket className="h-4.5 w-4.5" /> Start shopping
            </LinkButton>
          }
        />
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <OrderCard key={order._id} order={order} onCancel={setToCancel} />
          ))}
        </div>
      )}

      <Modal open={!!toCancel} onClose={() => setToCancel(null)} title="Cancel this order?">
        {toCancel && (
          <div>
            <p className="text-sm text-stone-600">
              Order <strong className="text-leaf-900">{toCancel.orderNumber}</strong> from{" "}
              <strong className="text-leaf-900">{toCancel.storeName}</strong> (
              {money(toCancel.total)}) will be cancelled and the items returned to
              the store&apos;s stock. This cannot be undone.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Button variant="outline" onClick={() => setToCancel(null)} disabled={cancelOrder.isPending}>
                Keep order
              </Button>
              <Button
                variant="danger"
                disabled={cancelOrder.isPending}
                onClick={() => cancelOrder.mutate(toCancel._id)}
              >
                {cancelOrder.isPending ? (
                  <>
                    <Loader2 className="h-4.5 w-4.5 animate-spin" /> Cancelling…
                  </>
                ) : (
                  "Yes, cancel order"
                )}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
