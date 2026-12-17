"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CircleSlash, CreditCard, Package, ShoppingBasket } from "lucide-react";
import { Card, LinkButton, LoadingBlock } from "@/components/ui";

function PaymentCancel() {
  const searchParams = useSearchParams();
  const order = searchParams.get("order");

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 lg:py-20">
      <Card className="p-8 text-center sm:p-12">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-amber-600">
          <CircleSlash className="h-10 w-10" />
        </span>
        <h1 className="font-display mt-6 text-3xl font-semibold text-leaf-900">
          Payment cancelled
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-stone-500">
          You cancelled the online payment
          {order ? (
            <>
              {" "}
              for order <span className="font-bold text-leaf-900">{order}</span>
            </>
          ) : null}
          , so no money was charged. Your cart is still saved — complete the
          order whenever you are ready, or choose Cash on Delivery instead.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <LinkButton href="/dashboard/customer/checkout">
            <CreditCard className="h-4.5 w-4.5" /> Back to Checkout
          </LinkButton>
          <LinkButton href="/dashboard/customer/my-cart" variant="outline">
            <ShoppingBasket className="h-4.5 w-4.5" /> View My Cart
          </LinkButton>
          <LinkButton href="/shop" variant="outline">
            <Package className="h-4.5 w-4.5" /> Continue Shopping
          </LinkButton>
        </div>
      </Card>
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
