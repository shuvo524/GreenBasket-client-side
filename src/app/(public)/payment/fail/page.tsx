"use client";

import { motion } from "motion/react";

import { CreditCard, Package, ShoppingBasket, XCircle } from "lucide-react";
import { LinkButton } from "@/components/ui";

export default function PaymentFailPage() {
  return (
    <section className="aurora-mesh relative flex w-full flex-1 items-center justify-center overflow-hidden px-3.5 py-10 min-[420px]:px-4 sm:px-6 sm:py-14 lg:py-20">
      <div aria-hidden className="animate-blob pointer-events-none absolute -top-24 -left-24 h-80 w-80 bg-[#a3e635]/25 blur-3xl" />
      <div aria-hidden className="animate-blob pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 bg-[#e3b341]/25 blur-3xl [animation-delay:-6s]" />
      <div aria-hidden className="grain-overlay pointer-events-none absolute inset-0 opacity-40" />
      <motion.div initial={{ y: 28, scale: 0.98 }} animate={{ y: 0, scale: 1 }} transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }} className="glass-dark tilt-card relative w-full max-w-2xl overflow-hidden rounded-[2rem] p-6 text-center transition duration-500 before:absolute before:inset-x-0 before:top-0 before:h-1.5 before:animate-gradient-pan before:bg-gradient-to-r before:from-[#65a30d] before:via-[#e3b341] before:to-[#a3e635] before:bg-[length:200%_auto] hover:-translate-y-1 hover:glow-lime min-[420px]:p-8 sm:rounded-[2.5rem] sm:p-12">
        <span className="animate-float-y glow-lime mx-auto flex h-16 w-16 items-center justify-center sm:h-20 sm:w-20 rounded-full bg-gradient-to-br from-[#7f1d1d] to-[#c2410c] text-[#faf6ee] ring-1 ring-[#C6A15B] ring-offset-4 ring-offset-[#06231b]">
          <XCircle className="h-10 w-10" />
        </span>
        <h1 className="mt-7 font-display text-[2rem] leading-[1.1] font-semibold tracking-tight break-words text-[#faf6ee] min-[420px]:text-4xl sm:text-[2.75rem] sm:leading-[1.05]">
          Payment failed
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#faf6ee]/75">
          Your online payment could not be completed, so no money was charged.
          Your cart is still saved — you can try paying again, or choose Cash
          on Delivery at checkout instead.
        </p>
        <div className="mt-8 flex flex-col flex-wrap justify-center gap-3 min-[560px]:flex-row [&>*]:min-h-12 [&>*]:w-full [&>*]:justify-center min-[560px]:[&>*]:w-auto">
          <LinkButton href="/dashboard/customer/checkout" variant="secondary">
            <CreditCard className="h-4.5 w-4.5" /> Back to Checkout
          </LinkButton>
          <LinkButton href="/dashboard/customer/my-cart" variant="outline">
            <ShoppingBasket className="h-4.5 w-4.5" /> View My Cart
          </LinkButton>
          <LinkButton href="/dashboard/customer/my-orders" variant="outline">
            <Package className="h-4.5 w-4.5" /> My Orders
          </LinkButton>
        </div>
        <p className="mt-6 text-sm text-[#faf6ee]/75">
          Or keep browsing fresh groceries in the{" "}
          <a href="/shop" className="inline-flex min-h-11 items-center rounded-full px-1.5 font-semibold text-[#f6d365] underline decoration-[#C6A15B]/60 underline-offset-4 transition hover:-translate-y-px hover:text-[#faf6ee]">
            shop
          </a>
          .
        </p>
      </motion.div>
    </section>
  );
}
