"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Loader2, Package, ShoppingBasket, TriangleAlert } from "lucide-react";
import { apiGet } from "@/lib/api";
import { money } from "@/lib/format";
import type { Order } from "@/lib/types";
import { Badge, Card, LinkButton, LoadingBlock } from "@/components/ui";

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
    <section className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 lg:py-20">
      <Card className="p-8 text-center sm:p-12">
        {!sessionId ? (
          <>
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <TriangleAlert className="h-10 w-10" />
            </span>
            <h1 className="font-display mt-6 text-3xl font-semibold text-leaf-900">
              No payment session found
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm text-stone-500">
              This page is reached after an online payment. If you just paid,
              please check My Orders — your payment status will be shown there.
            </p>
          </>
        ) : isLoading ? (
          <>
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-leaf-50 text-leaf-600">
              <Loader2 className="h-10 w-10 animate-spin" />
            </span>
            <h1 className="font-display mt-6 text-3xl font-semibold text-leaf-900">
              Verifying your payment…
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm text-stone-500">
              Please wait a moment while we confirm your payment with the bank.
              Do not close this page.
            </p>
          </>
        ) : isError ? (
          <>
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-amber-600">
              <TriangleAlert className="h-10 w-10" />
            </span>
            <h1 className="font-display mt-6 text-3xl font-semibold text-leaf-900">
              We could not verify it here
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm text-stone-500">
              {error instanceof Error
                ? error.message
                : "Something went wrong while verifying your payment."}{" "}
              Don&apos;t worry — if the payment went through, your order will
              show as Paid in My Orders within a few minutes.
            </p>
          </>
        ) : (
          <>
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-10 w-10" />
            </span>
            <h1 className="font-display mt-6 text-3xl font-semibold text-leaf-900">
              {paid ? "Payment successful!" : "Order received!"}
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm text-stone-500">
              {paid
                ? "Thank you for shopping with GreenBasket. Your order is confirmed and the store will start preparing it soon."
                : "Your payment is still being confirmed. Your order will update to Paid in My Orders as soon as the bank confirms it."}
            </p>
            {data?.order && (
              <div className="mx-auto mt-6 grid max-w-md gap-3 rounded-2xl bg-leaf-50 px-5 py-4 text-left text-sm">
                <p className="flex items-center justify-between">
                  <span className="text-stone-500">Order number</span>
                  <span className="font-bold text-leaf-900">{data.order.orderNumber}</span>
                </p>
                <p className="flex items-center justify-between">
                  <span className="text-stone-500">Store</span>
                  <span className="font-semibold text-stone-800">{data.order.storeName}</span>
                </p>
                <p className="flex items-center justify-between">
                  <span className="text-stone-500">Amount</span>
                  <span className="font-bold text-leaf-800">{money(data.order.total)}</span>
                </p>
                <p className="flex items-center justify-between">
                  <span className="text-stone-500">Payment status</span>
                  <Badge>{data.paymentStatus || data.order.paymentStatus}</Badge>
                </p>
                <p className="flex items-center justify-between">
                  <span className="text-stone-500">Order status</span>
                  <Badge>{data.order.status}</Badge>
                </p>
              </div>
            )}
          </>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <LinkButton href="/dashboard/customer/my-orders">
            <Package className="h-4.5 w-4.5" /> My Orders
          </LinkButton>
          <LinkButton href="/shop" variant="outline">
            <ShoppingBasket className="h-4.5 w-4.5" /> Continue Shopping
          </LinkButton>
        </div>
      </Card>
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
