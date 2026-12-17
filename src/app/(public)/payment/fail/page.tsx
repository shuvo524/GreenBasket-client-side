"use client";

import { CreditCard, Package, ShoppingBasket, XCircle } from "lucide-react";
import { Card, LinkButton } from "@/components/ui";

export default function PaymentFailPage() {
  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6 lg:py-20">
      <Card className="p-8 text-center sm:p-12">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-red-600">
          <XCircle className="h-10 w-10" />
        </span>
        <h1 className="font-display mt-6 text-3xl font-semibold text-leaf-900">
          Payment failed
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-stone-500">
          Your online payment could not be completed, so no money was charged.
          Your cart is still saved — you can try paying again, or choose Cash
          on Delivery at checkout instead.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <LinkButton href="/dashboard/customer/checkout">
            <CreditCard className="h-4.5 w-4.5" /> Back to Checkout
          </LinkButton>
          <LinkButton href="/dashboard/customer/my-cart" variant="outline">
            <ShoppingBasket className="h-4.5 w-4.5" /> View My Cart
          </LinkButton>
          <LinkButton href="/dashboard/customer/my-orders" variant="outline">
            <Package className="h-4.5 w-4.5" /> My Orders
          </LinkButton>
        </div>
        <p className="mt-6 text-sm text-stone-500">
          Or keep browsing fresh groceries in the{" "}
          <a href="/shop" className="font-semibold text-leaf-700 hover:underline">
            shop
          </a>
          .
        </p>
      </Card>
    </section>
  );
}
