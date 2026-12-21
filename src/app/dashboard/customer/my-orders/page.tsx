"use client";

import { motion } from "motion/react";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Banknote, ChevronDown, CreditCard, Loader2, MapPin, Package, Phone, ShoppingBasket, Store, XCircle } from "lucide-react";
import { toast } from "sonner";
import { apiGet, apiPatch, apiPost } from "@/lib/api";
import { formatDateTime, money } from "@/lib/format";
import { ORDER_STATUSES, type Order } from "@/lib/types";
import { Badge, Button, Card, EmptyState, ErrorState, LinkButton, Modal, PageHeader, Skeleton } from "@/components/ui";
import SafeImage from "@/components/safe-image";

const PROGRESS_STEPS = ORDER_STATUSES.filter((s) => s !== "Cancelled");

function StatusProgress({ order }: { order: Order }) {
  if (order.status === "Cancelled") {
    return (
      <p className="flex items-center gap-2 rounded-2xl bg-[#450a0a] px-4 py-2.5 text-sm font-medium text-red-300">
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
                i <= current ? "glow-lime bg-gradient-to-br from-[#0b3d2e] via-[#65a30d] to-[#a3e635] text-white ring-2 ring-[#e3b341]/60" : "glass-light text-[#cfe3b8]"
              }`}
            >
              {i + 1}
            </span>
            {i < PROGRESS_STEPS.length - 1 && (
              <span className={`mx-1 h-1 flex-1 rounded-full ${i < current ? "bg-gradient-to-r from-[#65a30d] via-[#e3b341] to-[#a3e635]" : "bg-[#0d4a34]"}`} />
            )}
          </div>
        ))}
      </div>
      <div className="mt-2 hidden justify-between text-[10px] font-medium text-[#cfe3b8] md:flex">
        {PROGRESS_STEPS.map((step, i) => (
          <span key={step} className={i === current ? "font-bold text-[#f2f5dc]" : ""}>
            {step}
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-[#cfe3b8] md:hidden">
        Step {current + 1} of {PROGRESS_STEPS.length}: <strong className="text-[#f2f5dc]">{order.status}</strong>
      </p>
    </div>
  );
}

function OrderCard({
  order,
  onCancel,
  onPayNow,
  paying,
}: {
  order: Order;
  onCancel: (order: Order) => void;
  onPayNow: (order: Order) => void;
  paying: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const itemCount = order.items.reduce((sum, i) => sum + i.qty, 0);
  const unpaidStripe =
    order.paymentMethod === "Stripe" &&
    order.paymentStatus === "Unpaid" &&
    order.status !== "Cancelled";
  const summary = order.items
    .slice(0, 3)
    .map((i) => `${i.name} ×${i.qty}`)
    .join(", ");

  return (
    <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! transition duration-300 hover:-translate-y-0.5 hover:border-[#C6A15B]/70 tilt-card hover:glow-lime">
      <div className="flex flex-wrap items-start gap-3">
        <span className="animate-float-y flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0b3d2e] to-[#65a30d] text-[#f6d365] shadow-card">
          <Package className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2">
            <span className="font-display text-xl font-semibold tracking-tight text-[#f2f5dc]">{order.orderNumber}</span>
            <Badge>{order.status}</Badge>
            {order.paymentStatus.toLowerCase() !== order.status.toLowerCase() && (
              <Badge>{order.paymentStatus}</Badge>
            )}
            {unpaidStripe && (
              <span className="inline-flex items-center rounded-full bg-[#0d4a34] px-2.5 py-1 text-xs font-bold text-[#f2c230] ring-1 ring-[#E8C87E]/70">
                Card payment pending
              </span>
            )}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#cfe3b8]">
            <span className="inline-flex items-center gap-1">
              <Store className="h-3.5 w-3.5" /> {order.storeName}
            </span>
            <span>· {formatDateTime(order.createdAt)}</span>
            <span>· {itemCount} item(s)</span>
          </p>
          <p className="mt-1 line-clamp-1 text-sm text-[#cfe3b8]">
            {summary}
            {order.items.length > 3 ? ` and ${order.items.length - 3} more` : ""}
          </p>
        </div>
        <div className="text-right">
          <p className="font-display text-2xl font-semibold tracking-tight text-[#f2f5dc]">{money(order.total)}</p>
          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#cfe3b8]">
            {order.paymentMethod === "Stripe" ? (
              <>
                <CreditCard className="h-3.5 w-3.5" />
                {order.paymentStatus === "Paid" ? "Paid online" : "Online payment unpaid"}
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

      {unpaidStripe && (
        <p className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[#c9a227]/50 bg-gradient-to-r from-[#0d4a34] to-[#1a6b4a] px-4 py-3 text-sm text-[#f2c230]">
          <CreditCard className="h-5 w-5 shrink-0" />
          <span className="flex-1">
            This order is <strong>unpaid</strong> — the card payment was not completed.
            Pay now to confirm it, or cancel the order below.
          </span>
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        {unpaidStripe && (
          <Button variant="secondary" onClick={() => onPayNow(order)} disabled={paying}>
            {paying ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" /> Starting payment…
              </>
            ) : (
              <>
                <CreditCard className="h-4.5 w-4.5" /> Pay now · {money(order.total)}
              </>
            )}
          </Button>
        )}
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
        <motion.div initial={{ y: 14 }} animate={{ y: 0 }} transition={{ duration: 0.32 }} className="mt-5 grid gap-5 border-t border-dashed border-[#c9a227]/35 pt-5 xl:grid-cols-2">
          <ul className="grid content-start gap-3">
            {order.items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3">
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0d4a34] to-[#1a6b4a]">
                  <SafeImage src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-[#f2f5dc]">{item.name}</span>
                  <span className="block text-xs text-[#cfe3b8]">
                    {money(item.price)} × {item.qty} ({item.unit})
                  </span>
                </span>
                <span className="text-sm font-bold text-[#f2f5dc]">{money(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="grid content-start gap-3 text-sm">
            <p className="flex items-start gap-2 text-[#cfe3b8]">
              <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#f2c230]" />
              <span>
                <strong className="text-[#f2f5dc]">{order.customerName}</strong>
                <br />
                {order.address}
              </span>
            </p>
            <p className="flex items-center gap-2 text-[#cfe3b8]">
              <Phone className="h-4.5 w-4.5 shrink-0 text-[#f2c230]" /> {order.phone}
            </p>
            <dl className="glass-light grid gap-1.5 rounded-2xl px-4 py-3">
              <div className="flex justify-between">
                <dt className="text-[#cfe3b8]">Subtotal</dt>
                <dd className="font-semibold">{money(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-[#f2f5dc]">
                  <dt>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</dt>
                  <dd className="font-semibold">−{money(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#cfe3b8]">Delivery charge</dt>
                <dd className="font-semibold">{order.deliveryCharge === 0 ? "FREE" : money(order.deliveryCharge)}</dd>
              </div>
              <div className="flex justify-between border-t border-[#c9a227]/35 pt-1.5">
                <dt className="font-semibold text-[#cfe3b8]">Total</dt>
                <dd className="font-bold text-[#f2f5dc]">{money(order.total)}</dd>
              </div>
              {order.transactionId && (
                <div className="flex justify-between gap-3">
                  <dt className="text-[#cfe3b8]">Transaction</dt>
                  <dd className="truncate font-mono text-xs">{order.transactionId}</dd>
                </div>
              )}
            </dl>
          </div>
        </motion.div>
      )}
    </Card>
  );
}

export default function MyOrdersPage() {
  const qc = useQueryClient();
  const [toCancel, setToCancel] = useState<Order | null>(null);

  const { data: orders, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["my-orders"],
    queryFn: () => apiGet<Order[]>("/api/orders/my"),
  });

  const payNow = useMutation({
    mutationFn: (id: string) =>
      apiPost<{ checkoutUrl?: string }>(`/api/orders/${id}/pay`),
    onSuccess: (result) => {
      if (result?.checkoutUrl) {
        toast.info("Redirecting to secure card payment…");
        window.location.href = result.checkoutUrl;
        return;
      }
      toast.error("Online payment could not be started. Please try again in a moment.");
    },
    onError: (e) =>
      toast.error(
        e instanceof Error
          ? e.message
          : "Online payment is unavailable right now. Please try again later.",
      ),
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
    <motion.div
      initial={{ y: 20, scale: 0.995 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className="min-w-0"
    >
      <PageHeader
        title="My Orders"
        subtitle="Track every grocery order from confirmation to your doorstep."
        action={
          <LinkButton href="/shop" variant="outline">
            <ShoppingBasket className="h-4.5 w-4.5" /> Shop more
          </LinkButton>
        }
      />

      {isLoading ? (
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="We could not load your orders"
          message={
            error instanceof Error
              ? error.message
              : "Your orders could not be loaded right now. This does not mean you have no orders — please try again."
          }
          onRetry={() => refetch()}
        />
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
          {orders.map((order, i) => (
            <motion.div key={order._id} initial={{ y: 24 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.4, delay: Math.min(i, 3) * 0.07 }} className="min-w-0">
            <OrderCard
              order={order}
              onCancel={setToCancel}
              onPayNow={(o) => payNow.mutate(o._id)}
              paying={payNow.isPending && payNow.variables === order._id}
            />
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={!!toCancel} onClose={() => setToCancel(null)} title="Cancel this order?">
        {toCancel && (
          <div>
            <p className="text-sm text-[#cfe3b8]">
              Order <strong className="text-[#f2f5dc]">{toCancel.orderNumber}</strong> from{" "}
              <strong className="text-[#f2f5dc]">{toCancel.storeName}</strong> (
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
    </motion.div>
  );
}
