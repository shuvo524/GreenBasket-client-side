"use client";

import { motion } from "motion/react";

import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { CircleSlash, CreditCard, Loader2, Package, ShoppingBasket } from "lucide-react";
import { LinkButton, LoadingBlock } from "@/components/ui";
import { apiPost } from "@/lib/api";

type VerifyState =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "done"; message: string }
  | { kind: "error"; message: string };

function PaymentCancel() {
  const searchParams = useSearchParams();
  const qc = useQueryClient();
  const order = searchParams.get("order");
  const sessionId = searchParams.get("session_id");
  const [verify, setVerify] = useState<VerifyState>({ kind: "idle" });
  const started = useRef(false);

  // Tell the server the Stripe session was cancelled so it can cancel the
  // unpaid order and return the reserved stock to the store.
  useEffect(() => {
    if (!sessionId || started.current) return;
    started.current = true;
    setVerify({ kind: "checking" });
    apiPost<{ message?: string; orderNumber?: string }>("/api/payments/cancel-verify", {
      sessionId,
    })
      .then((data) => {
        setVerify({
          kind: "done",
          message:
            data?.message ||
            "Your unpaid order has been cancelled and the items were returned to the store's stock.",
        });
        qc.invalidateQueries({ queryKey: ["cart"] });
        qc.invalidateQueries({ queryKey: ["my-orders"] });
        qc.invalidateQueries({ queryKey: ["customer-stats"] });
      })
      .catch((e) => {
        setVerify({
          kind: "error",
          message:
            e instanceof Error
              ? e.message
              : "We could not confirm the cancellation with the server. If the order still shows as unpaid in My Orders, you can pay or cancel it from there.",
        });
      });
  }, [sessionId, qc]);

  return (
    <section className="aurora-mesh relative flex w-full flex-1 items-center justify-center overflow-hidden px-3.5 py-10 min-[420px]:px-4 sm:px-6 sm:py-14 lg:py-20">
      <div aria-hidden className="animate-blob pointer-events-none absolute -top-24 -left-24 h-80 w-80 bg-[#a3e635]/25 blur-3xl" />
      <div aria-hidden className="animate-blob pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 bg-[#e3b341]/25 blur-3xl [animation-delay:-6s]" />
      <div aria-hidden className="grain-overlay pointer-events-none absolute inset-0 opacity-40" />
      <motion.div initial={{ y: 28, scale: 0.98 }} animate={{ y: 0, scale: 1 }} transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }} className="glass-dark tilt-card relative w-full max-w-2xl overflow-hidden rounded-[2rem] p-6 text-center transition duration-500 before:absolute before:inset-x-0 before:top-0 before:h-1.5 before:animate-gradient-pan before:bg-gradient-to-r before:from-[#65a30d] before:via-[#e3b341] before:to-[#a3e635] before:bg-[length:200%_auto] hover:-translate-y-1 hover:glow-lime min-[420px]:p-8 sm:rounded-[2.5rem] sm:p-12">
        <span className="animate-float-y glow-lime mx-auto flex h-16 w-16 items-center justify-center sm:h-20 sm:w-20 rounded-full glass-dark text-[#f6d365] ring-1 ring-[#C6A15B] ring-offset-4 ring-offset-[#06231b]">
          <CircleSlash className="h-10 w-10" />
        </span>
        <h1 className="mt-7 font-display text-[2rem] leading-[1.1] font-semibold tracking-tight break-words text-[#faf6ee] min-[420px]:text-4xl sm:text-[2.75rem] sm:leading-[1.05]">
          Payment cancelled
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#faf6ee]/75">
          You cancelled the online payment
          {order ? (
            <>
              {" "}
              for order <span className="font-display font-semibold text-[#faf6ee]">{order}</span>
            </>
          ) : null}
          , so no money was charged.
        </p>

        {verify.kind === "checking" && (
          <p className="mx-auto mt-6 flex max-w-md items-center justify-center gap-2 rounded-[1.25rem] glass-dark px-4 py-3 text-sm font-medium text-[#d9f99d]">
            <Loader2 className="h-4.5 w-4.5 animate-spin" />
            Confirming the cancellation and restoring stock…
          </p>
        )}
        {verify.kind === "done" && (
          <p role="status" className="mx-auto mt-6 max-w-md rounded-[1.25rem] glass-dark px-4 py-3 text-sm leading-relaxed text-[#d9f99d]">
            {verify.message}
          </p>
        )}
        {verify.kind === "error" && (
          <p role="alert" className="mx-auto mt-6 max-w-md rounded-[1.25rem] glass-dark px-4 py-3 text-sm leading-relaxed text-[#f6d365]">
            {verify.message}
          </p>
        )}
        {verify.kind === "idle" && (
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#faf6ee]/75">
            Your cart is still saved — complete the order whenever you are
            ready, or choose Cash on Delivery instead.
          </p>
        )}

        <div className="mt-8 flex flex-col flex-wrap justify-center gap-3 min-[560px]:flex-row [&>*]:min-h-12 [&>*]:w-full [&>*]:justify-center min-[560px]:[&>*]:w-auto">
          <LinkButton href="/dashboard/customer/my-orders" variant="secondary">
            <Package className="h-4.5 w-4.5" /> View My Orders
          </LinkButton>
          <LinkButton href="/dashboard/customer/checkout" variant="outline">
            <CreditCard className="h-4.5 w-4.5" /> Back to Checkout
          </LinkButton>
          <LinkButton href="/shop" variant="outline">
            <ShoppingBasket className="h-4.5 w-4.5" /> Continue Shopping
          </LinkButton>
        </div>
      </motion.div>
    </section>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<LoadingBlock label="Loading…" />}>
      <PaymentCancel />
    </Suspense>
  );
}
