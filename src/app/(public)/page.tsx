"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BadgePercent,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Leaf,
  Mail,
  MapPin,
  MousePointerClick,
  PackageCheck,
  Phone,
  Quote,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  Star,
  Truck,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import ProductCard from "@/components/product-card";
import {
  Button,
  EmptyState,
  LinkButton,
  ProductGridSkeleton,
  SectionHeading,
  Skeleton,
} from "@/components/ui";
import { apiGet } from "@/lib/api";
import { money } from "@/lib/format";
import { effectivePrice, type Category, type Product, type Store } from "@/lib/types";

/* ---------------------------------- Hero --------------------------------- */

const SLIDES = [
  {
    eyebrow: "Farm fresh, every morning",
    title: "Fresh groceries delivered to your door",
    description:
      "Vegetables, fruits, dairy and daily essentials picked from trusted local stores — ordered in minutes, delivered the same day.",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1600&auto=format&fit=crop",
    alt: "Fresh vegetables arranged at a grocery market",
  },
  {
    eyebrow: "Healthy choices, honest prices",
    title: "Eat well without overspending",
    description:
      "Weekly special offers, clear prices on every item and free delivery on orders of ৳1,000 or more. No hidden charges, ever.",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=1600&auto=format&fit=crop",
    alt: "A colourful bowl of fresh salad and vegetables",
  },
  {
    eyebrow: "Your neighbourhood stores, online",
    title: "Support local stores from home",
    description:
      "GreenBasket brings your nearby grocery stores online, so the shop you trust is now just a few taps away.",
    image:
      "https://images.unsplash.com/photo-1488459716781-31db52582fe9?q=80&w=1600&auto=format&fit=crop",
    alt: "Crates of fresh produce at a local market stall",
  },
];

function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % SLIDES.length),
      5500,
    );
    return () => clearInterval(timer);
  }, [paused]);

  const slide = SLIDES[index];
  const go = (dir: number) =>
    setIndex((i) => (i + dir + SLIDES.length) % SLIDES.length);

  return (
    <section
      className="relative overflow-hidden bg-leaf-900"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          <Image
            src={slide.image}
            alt={slide.alt}
            fill
            priority={index === 0}
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-leaf-900/90 via-leaf-900/70 to-leaf-900/25" />
        </motion.div>
      </AnimatePresence>

      <div className="relative mx-auto flex min-h-[480px] max-w-7xl flex-col justify-center px-4 py-20 sm:px-6 lg:min-h-[560px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={`text-${index}`}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.55 }}
            className="max-w-2xl"
          >
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold tracking-[0.18em] text-leaf-100 uppercase backdrop-blur">
              <Sprout className="h-4 w-4" /> {slide.eyebrow}
            </p>
            <h1 className="font-display text-4xl leading-tight font-semibold text-white sm:text-5xl lg:text-6xl">
              {slide.title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-leaf-50/90 sm:text-lg">
              {slide.description}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LinkButton href="/shop" variant="secondary" className="px-7 py-3 text-base">
                <ShoppingBasket className="h-5 w-5" /> Shop Now
              </LinkButton>
              <LinkButton href="/shop?offers=true" variant="white" className="px-7 py-3 text-base">
                <BadgePercent className="h-5 w-5" /> Today&apos;s Offers
              </LinkButton>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-12 flex items-center gap-4">
          <button
            onClick={() => go(-1)}
            aria-label="Previous slide"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex gap-2">
            {SLIDES.map((s, i) => (
              <button
                key={s.title}
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-2.5 rounded-full transition-all ${
                  i === index ? "w-9 bg-harvest" : "w-2.5 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
          <button
            onClick={() => go(1)}
            aria-label="Next slide"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ Shared bits ------------------------------ */

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
} as const;

function SectionError({ onRetry }: { onRetry: () => void }) {
  return (
    <EmptyState
      title="We could not load this section"
      message="The GreenBasket server may be waking up or temporarily unavailable. Please try again in a moment."
      action={<Button onClick={onRetry}>Try Again</Button>}
    />
  );
}

/* -------------------------------- Sections ------------------------------- */

function Categories() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiGet<Category[]>("/api/categories"),
  });

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
      <SectionHeading
        eyebrow="Browse the aisles"
        title="Shop by Category"
        subtitle="From farm vegetables to household essentials — find everything your kitchen needs in one basket."
      />
      {isPending ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
      ) : isError ? (
        <SectionError onRetry={() => refetch()} />
      ) : !data?.length ? (
        <EmptyState
          title="No categories yet"
          message="Categories will appear here as soon as our stores start stocking shelves."
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {data.map((cat, i) => (
            <motion.div
              key={cat._id}
              {...fadeUp}
              transition={{ duration: 0.4, delay: (i % 4) * 0.07 }}
            >
              <Link
                href={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="group relative block h-36 overflow-hidden rounded-3xl shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-leaf-600/15"
              >
                {cat.image ? (
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition duration-500 group-hover:scale-110"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-leaf-500 to-leaf-800">
                    <Leaf className="h-12 w-12 text-leaf-100/70" />
                  </span>
                )}
                <span className="absolute inset-0 bg-gradient-to-t from-leaf-900/85 via-leaf-900/20 to-transparent" />
                <span className="absolute right-4 bottom-3 left-4">
                  <span className="font-display text-lg font-semibold text-white">
                    {cat.name}
                  </span>
                  <span className="flex items-center gap-1 text-xs font-semibold text-leaf-100 opacity-0 transition group-hover:opacity-100">
                    Shop now <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}

function FeaturedProducts() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["products", "featured"],
    queryFn: () => apiGet<Product[]>("/api/products?featured=true&limit=8"),
  });

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <SectionHeading
          eyebrow="Hand-picked for you"
          title="Featured Products"
          subtitle="Our store managers' favourite picks this week — fresh, fairly priced and ready to deliver."
        />
        {isPending ? (
          <ProductGridSkeleton count={8} />
        ) : isError ? (
          <SectionError onRetry={() => refetch()} />
        ) : !data?.length ? (
          <EmptyState
            title="No featured products yet"
            message="Featured picks will show up here soon. In the meantime, browse the full shop."
            action={<LinkButton href="/shop">Browse the Shop</LinkButton>}
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {data.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
        <div className="mt-10 text-center">
          <LinkButton href="/shop" variant="outline" className="px-7 py-3">
            View All Products <ArrowRight className="h-4 w-4" />
          </LinkButton>
        </div>
      </div>
    </section>
  );
}

function SpecialOffers() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["products", "offers"],
    queryFn: () => apiGet<Product[]>("/api/products?offers=true&limit=4"),
  });

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
      <SectionHeading
        eyebrow="Save more this week"
        title="Special Offers"
        subtitle="Limited-time discounts from our partner stores. When the stock is gone, the deal is gone."
      />
      {isPending ? (
        <ProductGridSkeleton count={4} />
      ) : isError ? (
        <SectionError onRetry={() => refetch()} />
      ) : !data?.length ? (
        <EmptyState
          title="No offers running right now"
          message="Check back soon — our stores add new discounts every week."
          action={<LinkButton href="/shop">Shop Regular Prices</LinkButton>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {data.map((p, i) => {
            const price = effectivePrice(p);
            const pct = Math.round(((p.price - price) / p.price) * 100);
            return (
              <motion.article
                key={p._id}
                {...fadeUp}
                transition={{ duration: 0.4, delay: i * 0.07 }}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-b from-amber-50 to-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/15"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-leaf-50">
                  <Link href={`/products/${p._id}`} aria-label={p.name}>
                    <Image
                      src={p.image}
                      alt={p.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  </Link>
                  <span className="absolute top-3 left-3 rounded-full bg-harvest px-3 py-1 text-xs font-bold text-white shadow">
                    Save {pct}%
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs font-semibold tracking-wide text-leaf-600 uppercase">
                    {p.category} · {p.storeName}
                  </p>
                  <Link href={`/products/${p._id}`}>
                    <h3 className="mt-1 line-clamp-2 min-h-10 font-semibold text-stone-800 group-hover:text-leaf-700">
                      {p.name}
                    </h3>
                  </Link>
                  <div className="mt-auto pt-3">
                    <p className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-xl font-bold text-leaf-800">{money(price)}</span>
                      <span className="text-sm text-stone-400 line-through">
                        {money(p.price)}
                      </span>
                      <span className="text-xs text-stone-400">/ {p.unit}</span>
                    </p>
                    <p className="mt-1 text-xs font-semibold text-amber-600">
                      You save {money(p.price - price)} on every {p.unit}
                    </p>
                    <LinkButton href={`/products/${p._id}`} variant="secondary" className="mt-3 w-full">
                      <ShoppingBasket className="h-4 w-4" /> Shop Now
                    </LinkButton>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
      <div className="mt-10 text-center">
        <LinkButton href="/shop?offers=true" variant="outline" className="px-7 py-3">
          See All Offers <ArrowRight className="h-4 w-4" />
        </LinkButton>
      </div>
    </section>
  );
}

const WHY_CHOOSE = [
  {
    icon: Leaf,
    title: "Fresh and Quality Products",
    text: "Produce is sourced daily from local growers and checked by store managers before it ever reaches your basket.",
  },
  {
    icon: Wallet,
    title: "Affordable Prices",
    text: "Transparent pricing on every item, weekly discounts and coupons — plus free delivery on orders over ৳1,000.",
  },
  {
    icon: Truck,
    title: "Fast Home Delivery",
    text: "Order from a nearby store and get your groceries at your door the same day, carefully packed and on time.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment System",
    text: "Pay safely online with card through Stripe, or simply choose Cash on Delivery and pay when your order arrives.",
  },
];

function WhyChoose() {
  return (
    <section className="bg-leaf-900">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="mb-2 text-xs font-bold tracking-[0.2em] text-leaf-300 uppercase">
            The GreenBasket promise
          </p>
          <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">
            Why Choose GreenBasket
          </h2>
          <p className="mt-3 text-leaf-100/80">
            We built GreenBasket so weekly grocery shopping feels easy, honest and fresh again.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE.map((item, i) => (
            <motion.div
              key={item.title}
              {...fadeUp}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="h-full rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 transition hover:-translate-y-1 hover:bg-white/10"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-leaf-600 text-white">
                <item.icon className="h-6 w-6" />
              </span>
              <h3 className="font-display mt-4 text-lg font-semibold text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-leaf-100/80">{item.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  {
    icon: Search,
    title: "Browse & Search",
    text: "Explore categories or search for exactly what your kitchen needs across all partner stores.",
  },
  {
    icon: MousePointerClick,
    title: "Add to Basket",
    text: "Pick quantities, apply a coupon if you have one, and review your basket before checkout.",
  },
  {
    icon: CreditCard,
    title: "Pay Your Way",
    text: "Check out securely with card via Stripe, or choose Cash on Delivery and pay at your door.",
  },
  {
    icon: PackageCheck,
    title: "Delivered Fresh",
    text: "Track your order from confirmation to your doorstep — fresh, complete and on time.",
  },
];

function HowItWorks() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
      <SectionHeading
        eyebrow="Simple from start to finish"
        title="How It Works"
        subtitle="Four easy steps between you and a full kitchen."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <motion.div
            key={step.title}
            {...fadeUp}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            className="relative h-full rounded-3xl border border-leaf-100 bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-leaf-600/10"
          >
            <span className="font-display absolute top-4 right-5 text-4xl font-bold text-leaf-100">
              {i + 1}
            </span>
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-leaf-50 text-leaf-600">
              <step.icon className="h-7 w-7" />
            </span>
            <h3 className="font-display mt-4 text-lg font-semibold text-leaf-900">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-500">{step.text}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Stores() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["stores"],
    queryFn: () => apiGet<Store[]>("/api/stores"),
  });

  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <SectionHeading
          eyebrow="Near you"
          title="Our Partner Stores"
          subtitle="Real neighbourhood stores, managed by real people — now serving you online through GreenBasket."
        />
        {isPending ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        ) : isError ? (
          <SectionError onRetry={() => refetch()} />
        ) : !data?.length ? (
          <EmptyState
            title="No stores yet"
            message="Partner stores will appear here as soon as they open their GreenBasket shelves."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.map((store, i) => (
              <motion.article
                key={store._id}
                {...fadeUp}
                transition={{ duration: 0.4, delay: (i % 3) * 0.08 }}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-leaf-100 bg-cream shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-leaf-600/10"
              >
                <div className="relative aspect-[16/8] overflow-hidden bg-leaf-100">
                  {store.image ? (
                    <Image
                      src={store.image}
                      alt={store.name}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-leaf-500 to-leaf-800">
                      <ShoppingBasket className="h-14 w-14 text-leaf-100/70" />
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-xl font-semibold text-leaf-900">
                    {store.name}
                  </h3>
                  {store.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-stone-500">
                      {store.description}
                    </p>
                  )}
                  <div className="mt-3 space-y-1.5 text-sm text-stone-500">
                    {store.address && (
                      <p className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-leaf-600" /> {store.address}
                      </p>
                    )}
                    {store.phone && (
                      <p className="flex items-center gap-2">
                        <Phone className="h-4 w-4 shrink-0 text-leaf-600" /> {store.phone}
                      </p>
                    )}
                  </div>
                  <div className="mt-auto pt-4">
                    <LinkButton
                      href={`/shop?store=${encodeURIComponent(store._id)}`}
                      variant="outline"
                      className="w-full"
                    >
                      Shop from {store.name}
                    </LinkButton>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

const STATS = [
  { value: "24+", label: "Fresh products in catalogue" },
  { value: "8", label: "Grocery categories" },
  { value: "৳60", label: "Flat delivery charge" },
  { value: "Free", label: "Delivery over ৳1,000" },
];

const TESTIMONIALS = [
  {
    name: "Fatema Rahman",
    area: "Mirpur, Dhaka",
    quote:
      "The vegetables arrive fresher than what I used to pick myself at the bazaar, and I save an hour every week. GreenBasket is now my Saturday ritual.",
    rating: 5,
  },
  {
    name: "Tanvir Hasan",
    area: "Uttara, Dhaka",
    quote:
      "Prices are clear, the weekly offers are genuinely good, and Cash on Delivery makes it easy for my parents to order on their own.",
    rating: 5,
  },
  {
    name: "Sharmin Akter",
    area: "Dhanmondi, Dhaka",
    quote:
      "I ordered rice, eggs and fish in the morning and everything was at my door before lunch — neatly packed and exactly as described.",
    rating: 4,
  },
];

function StatsAndTestimonials() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
      <motion.div
        {...fadeUp}
        transition={{ duration: 0.5 }}
        className="grid grid-cols-2 gap-4 rounded-3xl bg-leaf-600 px-6 py-10 text-center shadow-lg shadow-leaf-600/20 lg:grid-cols-4"
      >
        {STATS.map((s) => (
          <div key={s.label}>
            <p className="font-display text-3xl font-bold text-white sm:text-4xl">{s.value}</p>
            <p className="mt-1 text-sm text-leaf-100">{s.label}</p>
          </div>
        ))}
      </motion.div>

      <div className="mt-16">
        <SectionHeading
          eyebrow="Happy kitchens"
          title="What Our Customers Say"
          subtitle="Real feedback from families who shop with GreenBasket every week."
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <motion.figure
              key={t.name}
              {...fadeUp}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="flex h-full flex-col rounded-3xl border border-leaf-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-leaf-600/10"
            >
              <Quote className="h-7 w-7 text-leaf-300" />
              <blockquote className="mt-3 flex-1 leading-relaxed text-stone-600">
                “{t.quote}”
              </blockquote>
              <div className="mt-4 flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s < t.rating ? "fill-harvest text-harvest" : "text-stone-300"
                    }`}
                  />
                ))}
              </div>
              <figcaption className="mt-3 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-leaf-600 font-bold text-white">
                  {t.name.charAt(0)}
                </span>
                <span>
                  <span className="block font-semibold text-stone-800">{t.name}</span>
                  <span className="block text-xs text-stone-400">{t.area}</span>
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Newsletter() {
  const [email, setEmail] = useState("");

  function subscribe(e: React.FormEvent) {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("You're on the list! Fresh offers will land in your inbox every week.");
    setEmail("");
  }

  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
      <motion.div
        {...fadeUp}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-leaf-700 to-leaf-900 px-6 py-12 text-center shadow-lg shadow-leaf-900/20 sm:px-12"
      >
        <Sprout className="absolute -top-6 -left-6 h-36 w-36 text-white/5" />
        <Leaf className="absolute -right-6 -bottom-6 h-36 w-36 text-white/5" />
        <div className="relative mx-auto max-w-xl">
          <p className="mb-2 text-xs font-bold tracking-[0.2em] text-leaf-300 uppercase">
            The weekly harvest letter
          </p>
          <h2 className="font-display text-3xl font-semibold text-white sm:text-4xl">
            Fresh offers, straight to your inbox
          </h2>
          <p className="mt-3 text-leaf-100/85">
            One short email a week with new discounts, seasonal produce and coupon codes.
            No spam — unsubscribe anytime.
          </p>
          <form
            onSubmit={subscribe}
            className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            <label className="relative flex-1">
              <Mail className="absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address"
                className="w-full rounded-full border border-white/20 bg-white py-3 pr-4 pl-11 text-sm text-stone-800 outline-none placeholder:text-stone-400 focus:ring-2 focus:ring-harvest"
              />
            </label>
            <Button type="submit" variant="secondary" className="px-7 py-3">
              Subscribe
            </Button>
          </form>
        </div>
      </motion.div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <Categories />
      <FeaturedProducts />
      <SpecialOffers />
      <WhyChoose />
      <HowItWorks />
      <Stores />
      <StatsAndTestimonials />
      <Newsletter />
    </>
  );
}
