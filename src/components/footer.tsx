"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import {
  ArrowUp, Clock, CreditCard, Heart, LayoutDashboard, LogIn, Mail, MapPin,
  Package, ShieldCheck, ShoppingBasket, Truck, UserPlus, Wallet,
} from "lucide-react";
import { useCurrentUser } from "@/hooks/use-shop";
import { dashboardPath } from "@/lib/types";
import Logo from "./logo";

// Transform-only entrance: footer content is never invisible on first paint.
const fadeUp = {
  initial: { y: 26 },
  whileInView: { y: 0 },
  viewport: { once: true, margin: "-40px" },
} as const;

export default function Footer() {
  const { user, isPending } = useCurrentUser();
  const footerRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start end", "end end"],
  });
  // Parallax: wordmark rises slower than the page, outline word drifts sideways.
  const wordmarkY = useTransform(scrollYProgress, [0, 1], [reduceMotion ? 0 : 56, 0]);
  const outlineX = useTransform(scrollYProgress, [0, 1], [reduceMotion ? 0 : -48, 0]);
  const linkCls =
    "group link-underline inline-flex min-h-11 items-center gap-2 px-1 py-1 transition duration-300 hover:translate-x-1 hover:text-gold-light";
  const headingCls = "micro-label text-gold-light";

  return (
    <footer ref={footerRef} className="mesh-emerald relative mt-auto overflow-hidden text-cream">
      <div className="aurora-mesh pointer-events-none absolute inset-0 opacity-50" aria-hidden />
      <div className="grain-overlay pointer-events-none absolute inset-0 opacity-25" aria-hidden />
      {/* Animated gradient crown */}
      <div
        className="animate-gradient-pan absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-lime-pop via-gold-light to-gold bg-[length:200%_auto]"
        aria-hidden
      />
      <div
        className="animate-blob pointer-events-none absolute -top-28 right-[10%] h-80 w-80 bg-gold/25 blur-3xl"
        aria-hidden
      />
      <div
        className="animate-blob pointer-events-none absolute bottom-[16%] -left-24 h-72 w-72 bg-lime-pop/15 blur-3xl"
        style={{ animationDelay: "5s" }}
        aria-hidden
      />
      <motion.p
        style={{ x: outlineX }}
        className="font-display text-outline-cream pointer-events-none absolute top-10 left-0 hidden text-[9rem] leading-none font-semibold italic select-none lg:block"
        aria-hidden
      >
        fresh
      </motion.p>

      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pt-12 pb-8 sm:px-6 md:grid-cols-2 lg:grid-cols-12">
        <motion.div {...fadeUp} transition={{ duration: 0.45, ease: "easeOut" }} className="lg:col-span-4">
          <Link href="/" className="inline-block transition duration-300 hover:scale-[1.03]">
            <Logo variant="light" showTagline markClassName="h-12 w-12" />
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/75">
            Fresh groceries from trusted local stores, delivered to your door.
            Order in minutes, pay by cash or card, and track every step.
          </p>
          <div className="mt-6 grid max-w-sm grid-cols-3 gap-2 text-center text-[11px] font-semibold text-cream/85">
            {[
              { icon: Truck, label: "Fast delivery", gradient: "from-lime-pop to-leaf-500" },
              { icon: ShieldCheck, label: "Quality checked", gradient: "from-gold-light to-gold-deep" },
              { icon: CreditCard, label: "Secure payment", gradient: "from-gold-light to-lime-pop" },
            ].map((b, i) => (
              <motion.span
                key={b.label}
                {...fadeUp}
                transition={{ duration: 0.4, delay: 0.1 + i * 0.08, ease: "easeOut" }}
                whileHover={{ y: -5, rotate: i % 2 === 0 ? -1 : 1 }}
                className="glass-dark block rounded-2xl px-2 py-3.5 transition-shadow duration-300 hover:shadow-[0_20px_40px_-16px_rgb(242_194_48/0.55)]"
              >
                <span
                  className={`mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-[#f2f5dc] shadow-lg ${b.gradient}`}
                >
                  <b.icon className="h-5 w-5" />
                </span>
                {b.label}
              </motion.span>
            ))}
          </div>
          <div className="mt-5 flex max-w-sm flex-wrap gap-2">
            {[
              { icon: Wallet, label: "Cash on Delivery" },
              { icon: CreditCard, label: "Card via Stripe" },
              { icon: Truck, label: "Free over ৳1,000" },
            ].map((chip) => (
              <span
                key={chip.label}
                className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-leaf-950/30 px-3 py-1.5 text-[11px] font-bold tracking-wide text-cream/90 uppercase backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-gold hover:bg-gold/15 hover:text-gold-light"
              >
                <chip.icon className="h-3.5 w-3.5 text-gold-light" />
                {chip.label}
              </span>
            ))}
          </div>
        </motion.div>

        <motion.div {...fadeUp} transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }} className="lg:col-span-2">
          <h2 className={headingCls}>Shop</h2>
          <motion.span initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.55, ease: "easeOut" }} className="mt-3 block h-1 w-10 origin-left rounded-full bg-gradient-to-r from-lime-pop to-gold" aria-hidden />
          <ul className="mt-3 space-y-0.5 text-sm text-cream/75">
            <li><Link href="/shop" className={linkCls}>All products</Link></li>
            <li><Link href="/shop?offers=true" className={linkCls}>Special offers</Link></li>
            <li><Link href="/shop?category=Vegetables" className={linkCls}>Vegetables</Link></li>
            <li><Link href="/shop?category=Fruits" className={linkCls}>Fruits</Link></li>
            <li><Link href="/shop?category=Dairy%20%26%20Eggs" className={linkCls}>Dairy &amp; Eggs</Link></li>
          </ul>
        </motion.div>

        <motion.div {...fadeUp} transition={{ duration: 0.45, delay: 0.16, ease: "easeOut" }} className="lg:col-span-3">
          <h2 className={headingCls}>Your account</h2>
          <motion.span initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.55, ease: "easeOut" }} className="mt-3 block h-1 w-10 origin-left rounded-full bg-gradient-to-r from-lime-pop to-gold" aria-hidden />
          <ul className="mt-3 space-y-0.5 text-sm text-cream/75">
            {isPending ? (
              <li className="h-5 w-32 animate-pulse rounded-full bg-[#0d4a34]/10" aria-hidden />
            ) : user ? (
              <>
                <li>
                  <Link href={dashboardPath(user.role)} className={linkCls}>
                    <LayoutDashboard className="h-4 w-4 text-gold-light" /> Dashboard
                  </Link>
                </li>
                {user.role === "customer" && (
                  <>
                    <li><Link href="/dashboard/customer/my-cart" className={linkCls}><ShoppingBasket className="h-4 w-4 text-gold-light" /> My cart</Link></li>
                    <li><Link href="/dashboard/customer/my-orders" className={linkCls}><Package className="h-4 w-4 text-gold-light" /> My orders</Link></li>
                    <li><Link href="/dashboard/customer/wishlist" className={linkCls}><Heart className="h-4 w-4 text-gold-light" /> Wishlist</Link></li>
                  </>
                )}
              </>
            ) : (
              <>
                <li><Link href="/login" className={linkCls}><LogIn className="h-4 w-4 text-gold-light" /> Login</Link></li>
                <li><Link href="/register" className={linkCls}><UserPlus className="h-4 w-4 text-gold-light" /> Register</Link></li>
              </>
            )}
            <li><Link href="/privacy-policy" className={linkCls}><ShieldCheck className="h-4 w-4 text-gold-light" /> Privacy Policy</Link></li>
          </ul>
        </motion.div>

        <motion.div {...fadeUp} transition={{ duration: 0.45, delay: 0.24, ease: "easeOut" }} className="lg:col-span-3">
          <h2 className={headingCls}>Get in touch</h2>
          <motion.span initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.55, ease: "easeOut" }} className="mt-3 block h-1 w-10 origin-left rounded-full bg-gradient-to-r from-lime-pop to-gold" aria-hidden />
          <ul className="mt-4 space-y-2.5 text-sm text-cream/75">
            <li className="flex gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold/15">
                <MapPin className="h-3.5 w-3.5 text-gold-light" />
              </span>
              GreenBasket Marketplace, Dhaka, Bangladesh
            </li>
            <li className="flex min-w-0 gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lime-pop/15">
                <Mail className="h-3.5 w-3.5 text-lime-pop" />
              </span>
              <a href="mailto:webdevelopmentlearner27@gmail.com" className="inline-flex min-h-11 min-w-0 items-center text-[13px] break-all transition hover:text-gold-light min-[420px]:whitespace-nowrap">
                webdevelopmentlearner27@gmail.com
              </a>
            </li>
            <li className="flex gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold/15">
                <Clock className="h-3.5 w-3.5 text-gold-light" />
              </span>
              Support &amp; delivery, 8am – 10pm every day
            </li>
          </ul>
          <p className="glass-dark mt-6 rounded-2xl px-4 py-3 text-xs leading-relaxed text-cream/80">
            Free delivery on orders of ৳1,000 or more. Cash on Delivery and
            secure card payment available.
          </p>
        </motion.div>
      </div>

      {/* Giant animated gradient wordmark */}
      <motion.div
        style={{ y: wordmarkY }}
        initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
        whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.85, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative px-4 sm:px-6"
        aria-hidden
      >
        <p
          className="font-display text-gradient-gold mx-auto max-w-7xl text-center leading-[0.85] font-semibold tracking-tight whitespace-nowrap select-none"
          style={{ fontSize: "clamp(3.2rem, 11.2vw, 10.5rem)" }}
        >
          GreenBasket
        </p>
      </motion.div>

      <div className="relative mt-8 border-t border-gold/35 bg-leaf-950/25">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 pt-5 pb-[max(5rem,calc(env(safe-area-inset-bottom)+4.25rem))] text-xs text-cream/70 sm:px-6 sm:pb-[max(5rem,calc(env(safe-area-inset-bottom)+4.25rem))]">
          <p>© {new Date().getFullYear()} GreenBasket. Fresh food, fair prices, fast delivery.</p>
          <p className="hidden tracking-[0.18em] uppercase md:block">
            Smart Grocery Marketplace &amp; Delivery System
          </p>
          <button type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="btn-shine group relative inline-flex min-h-11 items-center gap-2 overflow-hidden rounded-full border border-gold/45 bg-gradient-to-r from-leaf-950/35 to-gold/15 py-1.5 pr-4 pl-1.5 font-bold tracking-wide text-cream/85 uppercase shadow-card backdrop-blur transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-[1.03] hover:border-gold hover:text-gold-light hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#f2c230]/60 active:scale-95"
          >
            <span className="animate-bounce-soft flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-gold-light to-gold text-[#07271d] shadow-gold">
              <ArrowUp className="h-4 w-4" />
            </span>
            Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
