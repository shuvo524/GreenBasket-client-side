"use client";

import { motion } from "motion/react";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Loader2, Package, ShoppingBasket, TriangleAlert } from "lucide-react";
import { apiGet } from "@/lib/api";
import { money } from "@/lib/format";
import type { Order } from "@/lib/types";
import { Badge, LinkButton, LoadingBlock } from "@/components/ui";

interface VerifyResult {
  order: Order;
  paymentStatus: string;
}

function PaymentSuccess() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const qc = useQueryClient();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["payment-verify", sessionId],
    queryFn: () =>
      apiGet<VerifyResult>(`/api/payments/verify/${encodeURIComponent(sessionId || "")}`),
    enabled: !!sessionId,
    retry: 2,
  });

  const paid = data?.paymentStatus === "Paid" || data?.order?.paymentStatus === "Paid";

  useEffect(() => {
    if (data) {
      qc.invalidateQueries({ queryKey: ["cart"] });
      qc.invalidateQueries({ queryKey: ["my-orders"] });
      qc.invalidateQueries({ queryKey: ["customer-stats"] });
    }
  }, [data, qc]);

  return (
    <section className="aurora-mesh relative flex w-full flex-1 items-center justify-center overflow-hidden px-3.5 py-10 min-[420px]:px-4 sm:px-6 sm:py-14 lg:py-20">
      <div aria-hidden className="animate-blob pointer-events-none absolute -top-24 -left-24 h-80 w-80 bg-[#a3e635]/25 blur-3xl" />
      <div aria-hidden className="animate-blob pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 bg-[#e3b341]/25 blur-3xl [animation-delay:-6s]" />
      <div aria-hidden className="grain-overlay pointer-events-none absolute inset-0 opacity-40" />
      <motion.div initial={{ y: 28, scale: 0.98 }} animate={{ y: 0, scale: 1 }} transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }} className="glass-dark tilt-card relative w-full max-w-2xl overflow-hidden rounded-[2rem] p-6 text-center transition duration-500 before:absolute before:inset-x-0 before:top-0 before:h-1.5 before:animate-gradient-pan before:bg-gradient-to-r before:from-[#65a30d] before:via-[#e3b341] before:to-[#a3e635] before:bg-[length:200%_auto] hover:-translate-y-1 hover:glow-lime min-[420px]:p-8 sm:rounded-[2.5rem] sm:p-12">
        {!sessionId ? (
          <>
            <span className="animate-float-y glow-lime mx-auto flex h-16 w-16 items-center justify-center sm:h-20 sm:w-20 rounded-full glass-dark text-[#f6d365] ring-1 ring-[#C6A15B] ring-offset-4 ring-offset-[#06231b]">
              <TriangleAlert className="h-10 w-10" />
            </span>
            <h1 className="mt-7 font-display text-[2rem] leading-[1.1] font-semibold tracking-tight break-words text-[#faf6ee] min-[420px]:text-4xl sm:text-[2.75rem] sm:leading-[1.05]">
              No payment session found
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#faf6ee]/75">
              This page is reached after an online payment. If you just paid,
              please check My Orders — your payment status will be shown there.
            </p>
          </>
        ) : isLoading ? (
          <>
            <span className="animate-float-y glow-lime mx-auto flex h-16 w-16 items-center justify-center sm:h-20 sm:w-20 rounded-full glass-dark text-[#faf6ee] ring-1 ring-[#C6A15B] ring-offset-4 ring-offset-[#06231b]">
              <Loader2 className="h-10 w-10 animate-spin" />
            </span>
            <h1 className="mt-7 font-display text-[2rem] leading-[1.1] font-semibold tracking-tight break-words text-[#faf6ee] min-[420px]:text-4xl sm:text-[2.75rem] sm:leading-[1.05]">
              Verifying your payment…
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#faf6ee]/75">
              Please wait a moment while we confirm your payment with the bank.
              Do not close this page.
            </p>
          </>
        ) : isError ? (
          <>
            <span className="animate-float-y glow-lime mx-auto flex h-16 w-16 items-center justify-center sm:h-20 sm:w-20 rounded-full glass-dark text-[#f6d365] ring-1 ring-[#C6A15B] ring-offset-4 ring-offset-[#06231b]">
              <TriangleAlert className="h-10 w-10" />
            </span>
            <h1 className="mt-7 font-display text-[2rem] leading-[1.1] font-semibold tracking-tight break-words text-[#faf6ee] min-[420px]:text-4xl sm:text-[2.75rem] sm:leading-[1.05]">
              We could not verify it here
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#faf6ee]/75">
              {error instanceof Error
                ? error.message
                : "Something went wrong while verifying your payment."}{" "}
              Don&apos;t worry — if the payment went through, your order will
              show as Paid in My Orders within a few minutes.
            </p>
          </>
        ) : (
          <>
            <span className="animate-float-y glow-lime mx-auto flex h-16 w-16 items-center justify-center sm:h-20 sm:w-20 rounded-full bg-gradient-to-br from-[#256b4c] via-[#0b3d2e] to-[#65a30d] text-[#f6d365] ring-1 ring-[#C6A15B] ring-offset-4 ring-offset-[#06231b]">
              <CheckCircle2 className="h-10 w-10" />
            </span>
            <h1 className="mt-7 font-display text-[2rem] leading-[1.1] font-semibold tracking-tight break-words text-[#faf6ee] min-[420px]:text-4xl sm:text-[2.75rem] sm:leading-[1.05]">
              {paid ? "Payment successful!" : "Order received!"}
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#faf6ee]/75">
              {paid
                ? "Thank you for shopping with GreenBasket. Your order is confirmed and the store will start preparing it soon."
                : "Your payment is still being confirmed. Your order will update to Paid in My Orders as soon as the bank confirms it."}
            </p>
            {data?.order && (
              <motion.div initial={{ y: 16 }} animate={{ y: 0 }} transition={{ duration: 0.4, delay: 0.15 }} className="mx-auto mt-7 grid max-w-md gap-3 rounded-[1.5rem] glass-dark px-5 py-5 text-left text-sm transition duration-300 hover:glow-lime sm:px-6">
                <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <span className="text-[#faf6ee]/75">Order number</span>
                  <span className="font-display text-base font-semibold break-all text-[#faf6ee]">{data.order.orderNumber}</span>
                </p>
                <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <span className="text-[#faf6ee]/75">Store</span>
                  <span className="font-semibold text-[#faf6ee]">{data.order.storeName}</span>
                </p>
                <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <span className="text-[#faf6ee]/75">Amount</span>
                  <span className="font-display text-lg font-semibold text-[#faf6ee]">{money(data.order.total)}</span>
                </p>
                <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <span className="text-[#faf6ee]/75">Payment status</span>
                  <Badge>{data.paymentStatus || data.order.paymentStatus}</Badge>
                </p>
                <p className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <span className="text-[#faf6ee]/75">Order status</span>
                  <Badge>{data.order.status}</Badge>
                </p>
              </motion.div>
            )}
          </>
        )}

        <div className="mt-8 flex flex-col flex-wrap justify-center gap-3 min-[560px]:flex-row [&>*]:min-h-12 [&>*]:w-full [&>*]:justify-center min-[560px]:[&>*]:w-auto">
          <LinkButton href="/dashboard/customer/my-orders" variant="secondary">
            <Package className="h-4.5 w-4.5" /> My Orders
          </LinkButton>
          <LinkButton href="/shop" variant="outline">
            <ShoppingBasket className="h-4.5 w-4.5" /> Continue Shopping
          </LinkButton>
        </div>
      </motion.div>
    </section>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<LoadingBlock label="Loading payment status…" />}>
      <PaymentSuccess />
    </Suspense>
  );
}
