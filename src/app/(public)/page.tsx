"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgePercent,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Flame,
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
  Timer,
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
  Skeleton,
} from "@/components/ui";
import { apiGet, apiPost } from "@/lib/api";
import SafeImage from "@/components/safe-image";
import { money } from "@/lib/format";
import { effectivePrice, type Category, type Product, type Store } from "@/lib/types";

/* ------------------------------ Shared bits ------------------------------ */

// Transform-only entrance: content is never invisible/faded on first paint.
const fadeUp = {
  initial: { y: 36, scale: 0.97, rotate: 0.4 },
  whileInView: { y: 0, scale: 1, rotate: 0 },
  viewport: { once: true, margin: "-40px" },
} as const;

/** Magnetic hover: the child drifts toward the cursor, then springs home. */
function Magnetic({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 180, damping: 16, mass: 0.5 });
  const y = useSpring(my, { stiffness: 180, damping: 16, mass: 0.5 });
  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      className={`inline-block ${className}`}
      onMouseMove={(e) => {
        if (reduced || !ref.current || !window.matchMedia('(hover: hover) and (min-width: 1024px)').matches) return;
        const r = ref.current.getBoundingClientRect();
        mx.set(Math.max(-14, Math.min(14, (e.clientX - (r.left + r.width / 2)) * 0.28)));
        my.set(Math.max(-10, Math.min(10, (e.clientY - (r.top + r.height / 2)) * 0.32)));
      }}
      onMouseLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * 3D tilt card: fly-in on scroll, cursor-tracked rotateX/rotateY with a
 * moving specular shine. Transform-only entrance, so first paint is never blank.
 */
function Tilt({
  children,
  className = "",
  delay = 0,
  max = 7,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  max?: number;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const rx = useSpring(useMotionValue(0), { stiffness: 160, damping: 18, mass: 0.6 });
  const ry = useSpring(useMotionValue(0), { stiffness: 160, damping: 18, mass: 0.6 });
  const rect = useRef<DOMRect | null>(null);
  return (
    <motion.div
      ref={ref}
      {...fadeUp}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      whileHover={reduced ? undefined : { y: -8 }}
      whileTap={reduced ? undefined : { scale: 0.99 }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      className={`relative ${className}`}
      onMouseEnter={() => { rect.current = ref.current?.getBoundingClientRect() ?? null; }}
      onMouseMove={(e) => {
        // No tilt while the rail is being dragged: tilt + shine repaint on
        // every mousemove was the main source of drag lag.
        if (reduced || !rect.current || ref.current?.closest('[data-dragging="true"]')) return;
        if (!window.matchMedia('(hover: hover) and (min-width: 1024px)').matches) return;
        const r = rect.current;
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        ry.set((px - 0.5) * max * 2);
        rx.set((0.5 - py) * max * 2);
      }}
      onMouseLeave={() => {
        rect.current = null;
        rx.set(0);
        ry.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Scroll-parallax image: drifts inside its frame as the section passes. */
function ParallaxImage({
  src,
  alt,
  sizes,
  className = "",
}: {
  src?: string | null;
  alt: string;
  sizes: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [-6, 6]);
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden" aria-hidden={false}>
      <motion.div style={{ y }} className="absolute inset-x-0 -inset-y-6">
        <SafeImage
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className={`object-cover ${className}`}
        />
      </motion.div>
    </div>
  );
}

/** Drag / swipe / arrow carousel state shared by the home-page rails. */
function useCarousel() {
  const ref = useRef<HTMLDivElement>(null);
  // Progress bar is updated by writing transform directly to its DOM node.
  // setState here re-rendered the whole section (every card) on every
  // scroll frame, which made dragging the rail visibly laggy.
  const progressRef = useRef<HTMLSpanElement>(null);
  const scrollRaf = useRef(0);
  const drag = useRef({ down: false, startX: 0, startScroll: 0, moved: 0 });
  // Vertical wheel over the rail must scroll the PAGE, not get trapped by
  // the horizontal rail (trackpads/mice send small deltaX that made the
  // rail creep sideways while the page stayed put). Horizontal-dominant
  // wheel (shift+wheel / trackpad swipe) still scrolls the rail.
  const wheelCleanup = useRef<(() => void) | null>(null);
  const setRef = (el: HTMLDivElement | null) => {
    wheelCleanup.current?.();
    wheelCleanup.current = null;
    ref.current = el;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX) || e.deltaY === 0) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      window.scrollBy({ top: e.deltaY * unit, behavior: "instant" as ScrollBehavior });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    wheelCleanup.current = () => el.removeEventListener("wheel", onWheel);
  };
  const update = () => {
    if (scrollRaf.current) return;
    scrollRaf.current = requestAnimationFrame(() => {
      scrollRaf.current = 0;
      const el = ref.current, bar = progressRef.current;
      if (!el || !bar) return;
      const max = el.scrollWidth - el.clientWidth;
      const p = max > 0 ? Math.min(1, Math.max(0, el.scrollLeft / max)) : 0;
      bar.style.transform = `translateX(${p * 200}%)`;
    });
  };
  const scroll = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({
      left: dir * Math.max(el.clientWidth * 0.85, 280),
      behavior: reduced ? "auto" : "smooth",
    });
  };
  const handlers = {
    onScroll: update,
    // Native image drag would hijack mouse-drag scrolling of the rail.
    onDragStart: (e: React.DragEvent) => e.preventDefault(),
    onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "mouse" || !ref.current) return;
      ref.current.dataset.dragging = "true";
      drag.current = {
        down: true,
        startX: e.clientX,
        startScroll: ref.current.scrollLeft,
        moved: 0,
      };
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      if (!drag.current.down || !ref.current) return;
      const dx = e.clientX - drag.current.startX;
      drag.current.moved = Math.max(drag.current.moved, Math.abs(dx));
      ref.current.scrollLeft = drag.current.startScroll - dx;
    },
    onPointerUp: () => {
      drag.current.down = false;
      if (ref.current) delete ref.current.dataset.dragging;
    },
    onPointerLeave: () => {
      drag.current.down = false;
      if (ref.current) delete ref.current.dataset.dragging;
    },
    onClickCapture: (e: React.MouseEvent) => {
      if (drag.current.moved > 8) {
        e.preventDefault();
        e.stopPropagation();
        drag.current.moved = 0;
      }
    },
  };
  return [setRef, progressRef, scroll, handlers] as const;
}

const railClass =
  "flex items-stretch gap-4 overflow-x-auto overflow-y-hidden overscroll-x-contain px-1 py-3 -mx-1 cursor-grab active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [touch-action:pan-x_pan-y] [will-change:scroll-position] sm:gap-5";

function CarouselArrows({
  onPrev,
  onNext,
  label,
  dark = false,
}: {
  onPrev: () => void;
  onNext: () => void;
  label: string;
  dark?: boolean;
}) {
  const btn = dark
    ? "glass-dark text-cream hover:border-gold/70 hover:text-gold-light"
    : "border border-gold/60 bg-[#0d4a34]/85 text-[#f2f5dc] shadow-sm backdrop-blur hover:border-gold hover:bg-gold hover:text-[#07271d]";
  return (
    <div className="flex items-center gap-2.5">
      <button
        type="button"
        onClick={onPrev}
        aria-label={`Scroll ${label} left`}
        className={`btn-shine relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full shadow-card transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-105 hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#f2c230]/60 active:scale-95 ${btn}`}
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={onNext}
        aria-label={`Scroll ${label} right`}
        className={`btn-shine relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full shadow-card transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-105 hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#f2c230]/60 active:scale-95 ${btn}`}
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}

function CarouselProgress({ progressRef, dark = false }: { progressRef: React.RefObject<HTMLSpanElement | null>; dark?: boolean }) {
  return (
    <div
      className={`relative mx-auto mt-5 h-1.5 w-40 overflow-hidden rounded-full ${
        dark ? "bg-[#0d4a34]/20" : "bg-leaf-900/10"
      }`}
      aria-hidden
    >
      <span
        ref={progressRef}
        className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-lime-pop via-gold to-gold-light will-change-transform"
      />
    </div>
  );
}

function SectionError({ onRetry }: { onRetry: () => void }) {
  return (
    <EmptyState
      title="We could not load this section"
      message="The GreenBasket server may be waking up or temporarily unavailable. Please try again in a moment."
      action={<Button onClick={onRetry}>Try Again</Button>}
    />
  );
}

/** Rich section header: gradient pill eyebrow, huge title, animated gold rule. */
function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  dark = false,
}: {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: string;
  align?: "center" | "left";
  dark?: boolean;
}) {
  const centered = align === "center";
  return (
    <motion.div
      {...fadeUp}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className={`relative mb-12 max-w-2xl ${centered ? "mx-auto text-center" : ""}`}
    >
      <span
        className={`animate-blob pointer-events-none absolute -top-10 h-36 w-56 bg-gold/20 blur-3xl ${
          centered ? "left-1/2 -translate-x-1/2" : "-left-8"
        }`}
        aria-hidden
      />
      <p
        className={`inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-[11px] font-bold tracking-[0.26em] uppercase ${
          dark
            ? "glass-dark text-gold-light"
            : "border border-gold/40 bg-gradient-to-r from-gold/15 via-lime-pop/15 to-gold/15 text-gold-deep shadow-sm"
        }`}
      >
        <motion.span
          initial={{ rotate: -90, scale: 0.6 }}
          whileInView={{ rotate: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex"
          aria-hidden
        >
          <Sprout className="h-3.5 w-3.5" />
        </motion.span>
        {eyebrow}
      </p>
      <motion.h2
        initial={{ y: 22, filter: "blur(6px)" }}
        whileInView={{ y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className={`font-display mt-5 text-4xl leading-[1.02] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl ${
          dark ? "text-cream" : "text-[#f2f5dc]"
        }`}
      >
        {title}
      </motion.h2>
      <motion.span
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
        className={`mt-6 block h-1 w-24 rounded-full bg-gradient-to-r from-lime-pop via-gold to-gold-light ${
          centered ? "mx-auto origin-center" : "origin-left"
        }`}
        aria-hidden
      />
      {subtitle && (
        <motion.p
          initial={{ y: 16 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5, delay: 0.22, ease: "easeOut" }}
          className={`relative mt-5 leading-relaxed ${dark ? "text-cream/80" : "text-[#f2f5dc]/75"}`}
        >
          {subtitle}
        </motion.p>
      )}
    </motion.div>
  );
}

/** Animated number counter — counts up when scrolled into view. */
function CountUp({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  className = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: reduced ? 0 : 2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setDisplay(v),
    });
    return () => controls.stop();
  }, [inView, value, reduced]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {display.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}

/* ---------------------------------- Hero --------------------------------- */

const SLIDES = [
  {
    eyebrow: "Farm fresh, every morning",
    titleLead: "Fresh groceries,",
    titleAccent: "delivered",
    titleTail: "to your door.",
    description:
      "Vegetables, fruits, dairy and daily essentials picked from trusted local stores — ordered in minutes, delivered the same day.",
    image:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?q=70&w=1400&auto=format&fit=crop",
    alt: "Fresh vegetables arranged at a grocery market",
  },
  {
    eyebrow: "Healthy choices, honest prices",
    titleLead: "Eat well without",
    titleAccent: "overspending.",
    titleTail: "",
    description:
      "Weekly special offers, clear prices on every item and free delivery on orders of ৳1,000 or more. No hidden charges, ever.",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=70&w=1400&auto=format&fit=crop",
    alt: "A colourful bowl of fresh salad and vegetables",
  },
  {
    eyebrow: "Your neighbourhood stores, online",
    titleLead: "Support local stores",
    titleAccent: "from home.",
    titleTail: "",
    description:
      "GreenBasket brings your nearby grocery stores online, so the shop you trust is now just a few taps away.",
    image:
      "https://images.unsplash.com/photo-1488459716781-31db52582fe9?q=70&w=1400&auto=format&fit=crop",
    alt: "Crates of fresh produce at a local market stall",
  },
];

const SLIDE_MS = 6000;

/** Live catalogue size so the stats never disagree with the shop (27 today). */
function useProductCount() {
  const { data } = useQuery({
    queryKey: ["product-count"],
    queryFn: () => apiGet<Product[]>("/api/products?limit=50"),
  });
  return data?.length ?? 27;
}

const HERO_STATS = [
  { value: 27, suffix: "+", label: "Fresh products" },
  { value: 8, suffix: "", label: "Grocery categories" },
  { value: 4.9, suffix: "", decimals: 1, label: "Customer rating" },
  { value: 1000, prefix: "৳", suffix: "+", label: "Free delivery over" },
];

/** Headline with a masked word-by-word rise; the accent words keep the gold italic. */
function WordReveal({
  lead,
  accent,
  tail,
}: {
  lead: string;
  accent: string;
  tail: string;
}) {
  const reduced = useReducedMotion();
  const words = [
    ...lead.split(" ").filter(Boolean).map((text) => ({ text, accent: false })),
    ...accent.split(" ").filter(Boolean).map((text) => ({ text, accent: true })),
    ...tail.split(" ").filter(Boolean).map((text) => ({ text, accent: false })),
  ];
  return (
    <>
      {words.map((w, i) => (
        <span
          key={`${w.text}-${i}`}
          className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom"
        >
          <motion.span
            initial={reduced ? { y: 0 } : { y: "112%", rotate: 5 }}
            animate={{ y: 0, rotate: 0 }}
            transition={{ duration: 0.65, delay: 0.08 + i * 0.09, ease: [0.16, 1, 0.3, 1] }}
            className={`inline-block will-change-transform ${
              w.accent ? "text-gradient-gold pr-[0.08em] italic" : ""
            }`}
          >
            {w.text}
            {i < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </>
  );
}

function Hero() {
  const productCount = useProductCount();
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  // Scroll parallax: photo drifts down + zooms while copy lifts away.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgScrollY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [0, 36]);
  const bgScale = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [1, 1.03]);
  const contentY = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [0, -18]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);
  const scrollBar = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });

  // Mouse parallax: layers move at different depths toward / away from cursor.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 55, damping: 18, mass: 0.7 });
  const sy = useSpring(my, { stiffness: 55, damping: 18, mass: 0.7 });
  const bgMouseX = useTransform(sx, (v) => v * -6);
  const orb1X = useTransform(sx, (v) => v * 16);
  const orb1Y = useTransform(sy, (v) => v * 12);
  const orb2X = useTransform(sx, (v) => v * -12);
  const orb2Y = useTransform(sy, (v) => v * -10);
  const card1X = useTransform(sx, (v) => v * 10);
  const card1Y = useTransform(sy, (v) => v * 8);
  const card2X = useTransform(sx, (v) => v * -12);
  const card2Y = useTransform(sy, (v) => v * -9);
  const card3X = useTransform(sx, (v) => v * 14);
  const card3Y = useTransform(sy, (v) => v * 10);
  const cardsRotateY = useTransform(sx, (v) => v * 3);
  const cardsRotateX = useTransform(sy, (v) => v * -2);

  // Ticking progress keeps the bar, dots and auto-advance perfectly in sync,
  // and freezes cleanly while the visitor hovers / focuses the hero.
  useEffect(() => {
    if (paused || reduced) return;
    const tick = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), SLIDE_MS);
    return () => clearInterval(tick);
  }, [paused, reduced]);

  const slide = SLIDES[index];
  const goTo = (i: number) => setIndex(i);
  const go = (dir: number) => goTo((index + dir + SLIDES.length) % SLIDES.length);

  return (
    <section
      ref={sectionRef}
      className="relative isolate overflow-hidden bg-leaf-950 text-cream"
      onMouseEnter={() => setPaused(true)}
      onMouseMove={(e) => {
        if (reduced || !window.matchMedia('(hover: hover) and (min-width: 1024px)').matches) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onMouseLeave={() => {
        setPaused(false);
        mx.set(0);
        my.set(0);
      }}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-label="GreenBasket highlights"
    >
      {/* Full-bleed crossfading photo backdrop with Ken Burns drift */}
      <div className="absolute inset-0" aria-hidden>
        <motion.div
          style={{ y: bgScrollY, x: bgMouseX, scale: bgScale }}
          className="absolute -inset-x-8 -top-20 -bottom-20 will-change-transform"
        >
        {SLIDES.map((s, i) => (i === index || i === (index + 1) % SLIDES.length) && (
          <div
            key={s.image}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              i === index ? "opacity-100" : "opacity-0"
            }`}
          >
            <div
              className={`absolute inset-0 ${
                i === index && !reduced ? "animate-ken-burns" : ""
              }`}
            >
              <Image
                src={s.image}
                alt=""
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover"
              />
            </div>
          </div>
        ))}
        </motion.div>
        {/* Rich emerald + gold grading over the photo */}
        <div className="absolute inset-0 bg-gradient-to-r from-leaf-950/88 via-leaf-800/62 to-gold/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-leaf-950/90 via-leaf-900/25 to-leaf-950/35" />
        <div className="absolute inset-0 bg-[radial-gradient(900px_480px_at_85%_10%,rgb(242_194_48/0.42),transparent_60%),radial-gradient(700px_460px_at_8%_90%,rgb(163_230_53/0.26),transparent_58%),radial-gradient(600px_400px_at_55%_45%,rgb(20_102_68/0.35),transparent_65%)]" />
        <div className="grain-overlay absolute inset-0 opacity-20" />
        <motion.div style={{ x: orb1X, y: orb1Y }} className="absolute -top-24 right-[12%]">
          <div className="animate-blob h-72 w-72 bg-gradient-to-br from-gold/35 via-gold/20 to-transparent blur-3xl" />
        </motion.div>
        <motion.div style={{ x: orb2X, y: orb2Y }} className="absolute bottom-[8%] left-[38%]">
          <div
            className="animate-blob h-64 w-64 bg-gradient-to-br from-lime-pop/25 via-leaf-500/20 to-transparent blur-3xl"
            style={{ animationDelay: "4s" }}
          />
        </motion.div>
        {/* Drifting sparkle leaves */}
        {[
          { left: "6%", top: "18%", size: "h-5 w-5", delay: 0, dur: 7 },
          { left: "46%", top: "10%", size: "h-4 w-4", delay: 1.6, dur: 9 },
          { left: "88%", top: "64%", size: "h-6 w-6", delay: 0.8, dur: 8 },
          { left: "30%", top: "78%", size: "h-4 w-4", delay: 2.4, dur: 10 },
        ].map((leaf, i) => (
          <motion.span
            key={i}
            className="absolute hidden text-gold-light/50 sm:block"
            style={{ left: leaf.left, top: leaf.top }}
            animate={undefined}
            transition={{ duration: leaf.dur, delay: leaf.delay, repeat: Infinity, ease: "easeInOut" }}
          >
            <Leaf className={leaf.size} />
          </motion.span>
        ))}
      </div>

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative mx-auto flex min-h-[88svh] w-full max-w-7xl flex-col justify-center px-4 pt-14 pb-28 will-change-transform sm:px-6 lg:min-h-[calc(100svh-7.25rem)] lg:pt-16"
      >
        <div className="max-w-3xl">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`text-${index}`}
              initial={{ y: 26 }}
              animate={{ y: 0 }}
              exit={{ y: -16 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
            >
              <p className="glass-dark inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-[11px] font-bold tracking-[0.26em] text-gold-light uppercase">
                <span className="relative flex h-2 w-2" aria-hidden>
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-pop opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-pop" />
                </span>
                {slide.eyebrow}
              </p>
              <h1 className="font-display mt-6 text-[2.6rem] leading-[1.02] font-semibold tracking-tight text-balance drop-shadow-[0_10px_35px_rgb(0_0_0/0.45)] min-[400px]:text-[3.05rem] sm:text-7xl sm:leading-[0.98] lg:text-[5rem] xl:text-[5.6rem]">
                <WordReveal
                  lead={slide.titleLead}
                  accent={slide.titleAccent}
                  tail={slide.titleTail}
                />
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-cream/85 sm:text-lg">
                {slide.description}
              </p>
            </motion.div>
          </AnimatePresence>

          <motion.div
            initial={{ y: 22 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5, delay: 0.12, ease: "easeOut" }}
            className="mt-9 flex flex-wrap items-center gap-3 max-sm:pr-16"
          >
            <Magnetic>
            <Link
              href="/shop"
              className="btn-shine group relative glow-lime inline-flex min-h-11 items-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-gold-light via-gold to-gold-light bg-[length:200%_auto] py-2 pr-2 pl-7 text-base font-bold text-[#07271d] shadow-[0_18px_38px_-14px_rgba(224,170,18,0.65),inset_0_1px_0_rgba(255,255,255,0.5)] transition duration-500 outline-none hover:-translate-y-0.5 hover:scale-[1.04] hover:bg-right focus-visible:ring-4 focus-visible:ring-[#f2c230]/70 active:scale-95"
            >
              <ShoppingBasket className="h-5 w-5" />
              Shop Now
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-leaf-900 text-gold-light transition duration-300 group-hover:rotate-45">
                <ArrowUpRight className="h-5 w-5" />
              </span>
            </Link>
            </Magnetic>
            <Magnetic>
            <Link
              href="/shop?offers=true"
              className="btn-shine glass-dark relative inline-flex min-h-11 items-center gap-2 overflow-hidden rounded-full px-7 py-3.5 text-base font-semibold text-cream transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-[1.04] hover:border-gold/60 hover:text-gold-light hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#f2c230]/70 active:scale-95"
            >
              <BadgePercent className="h-5 w-5 text-gold-light" /> Today&apos;s Offers
            </Link>
            </Magnetic>
          </motion.div>

          {/* Glass search bar */}
          <motion.form
            initial={{ y: 22 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5, delay: 0.22, ease: "easeOut" }}
            onSubmit={(e) => {
              e.preventDefault();
              const q = new FormData(e.currentTarget).get("q")?.toString().trim();
              router.push(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
            }}
            className="mt-7 max-w-xl max-sm:mr-16"
            role="search"
            aria-label="Search groceries"
          >
            <label className="glass-light group block rounded-full p-1.5 transition duration-300 focus-within:shadow-[0_0_0_4px_rgb(242_194_48/0.45),0_24px_55px_-20px_rgb(0_0_0/0.6)]">
              <span className="relative block">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-gold-deep" />
                <input
                  name="q"
                  placeholder="Search fresh vegetables, rice, eggs, fish…"
                  aria-label="Search groceries"
                  className="w-full rounded-full bg-transparent py-3 pr-28 pl-12 text-sm text-[#f2f5dc] outline-none placeholder:text-[#f2f5dc]/60 sm:pr-32"
                />
                <button
                  type="submit"
                  className="btn-shine absolute top-1/2 right-0 flex min-h-11 -translate-y-1/2 items-center overflow-hidden rounded-full bg-gradient-to-r from-gold-light via-gold to-gold-light bg-[length:180%_auto] px-5 py-2.5 text-sm font-bold text-[#07271d] shadow-[0_14px_30px_-12px_rgba(13,74,52,0.65),inset_0_1px_0_rgba(255,255,255,0.3)] ring-1 ring-lime-pop/40 transition duration-300 outline-none hover:scale-[1.04] hover:bg-right hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#f2c230]/70 active:scale-95 sm:px-6"
                >
                  Search
                </button>
              </span>
            </label>
            <span className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-cream/70">
              <span className="font-semibold tracking-wide uppercase">Popular:</span>
              {["Vegetables", "Rice", "Eggs", "Fish", "Fruits"].map((term) => (
                <Link
                  key={term}
                  href={`/shop?search=${encodeURIComponent(term)}`}
                  className="inline-flex min-h-11 items-center rounded-full border border-[#c9a227]/25 bg-[#0d4a34]/5 px-3.5 py-1 font-medium text-cream/85 backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:scale-105 hover:border-gold/70 hover:bg-gold/20 hover:text-gold-light active:scale-95"
                >
                  {term}
                </Link>
              ))}
            </span>
          </motion.form>

          <motion.div
            initial={{ y: 22 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5, delay: 0.32, ease: "easeOut" }}
            className="mt-6 flex flex-wrap gap-x-5 gap-y-2"
          >
            {["Same-day delivery", "Free over ৳1,000", "Cash on Delivery", "Weekly offers"].map(
              (chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-cream/85 uppercase"
                >
                  <span className="h-1.5 w-1.5 rotate-45 bg-gold" aria-hidden />
                  {chip}
                </span>
              ),
            )}
          </motion.div>
        </div>

        {/* Floating glass cards (desktop) — mouse-depth parallax + 3D tilt */}
        <motion.div
          className="pointer-events-none absolute inset-y-0 right-6 hidden w-72 [perspective:1000px] xl:block"
          style={{ rotateX: cardsRotateX, rotateY: cardsRotateY }}
          aria-hidden
        >
          <motion.div style={{ x: card1X, y: card1Y }} className="absolute top-[13%] right-2 w-60">
            <div className="animate-float-y glass-dark tilt-card rounded-3xl p-4">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, star) => (
                  <motion.span
                    key={star}
                    animate={reduced ? undefined : { y: [0, -3, 0], rotate: [0, 12, 0] }}
                    transition={{ duration: 2.4, delay: star * 0.18, repeat: Infinity, ease: "easeInOut" }}
                    className="inline-flex"
                  >
                    <Star className="h-4 w-4 fill-gold text-gold" />
                  </motion.span>
                ))}
                <span className="font-display ml-1.5 text-2xl leading-none font-semibold text-cream">
                  4.9
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-cream/75">
                Loved by happy kitchens across the city, week after week.
              </p>
            </div>
          </motion.div>
          <motion.div style={{ x: card2X, y: card2Y }} className="absolute top-[42%] right-16 w-64">
            <div
              className="animate-float-y glass-dark tilt-card flex items-center gap-3 rounded-3xl p-4"
              style={{ animationDelay: "1.4s" }}
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-lime-pop to-leaf-500 text-[#f2f5dc] shadow-lg shadow-lime-pop/30">
                <Truck className="h-6 w-6" />
              </span>
              <span>
                <span className="font-display block leading-tight font-semibold text-cream">
                  Same-day delivery
                </span>
                <span className="block text-[11px] font-bold tracking-[0.14em] text-gold-light uppercase">
                  Free over ৳1,000
                </span>
              </span>
            </div>
          </motion.div>
          <motion.div style={{ x: card3X, y: card3Y }} className="absolute right-0 bottom-[24%] w-60">
            <div
              className="animate-float-y glass-dark tilt-card flex items-center gap-3 rounded-3xl p-4"
              style={{ animationDelay: "2.6s" }}
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-light to-gold text-[#07271d] shadow-gold">
                <Flame className="h-6 w-6" />
              </span>
              <span>
                <span className="font-display block leading-tight font-semibold text-cream">
                  Weekly offers
                </span>
                <span className="block text-[11px] font-bold tracking-[0.14em] text-lime-pop uppercase">
                  New deals every week
                </span>
              </span>
            </div>
          </motion.div>
        </motion.div>

        {/* Stats + slider controls */}
        <motion.div
          initial={{ y: 26 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.55, delay: 0.42, ease: "easeOut" }}
          className="mt-12 lg:mt-16"
        >
          <div className="glass-dark grid max-w-3xl grid-cols-2 gap-x-4 gap-y-6 rounded-[1.75rem] px-6 py-5 sm:grid-cols-4">
            {HERO_STATS.map((s, i) => (
              <div key={s.label}>
                <CountUp
                  value={i === 0 ? productCount : s.value}
                  prefix={s.prefix ?? ""}
                  suffix={i === 0 ? "" : s.suffix}
                  decimals={s.decimals ?? 0}
                  className="font-display text-3xl font-semibold text-gold-light tabular-nums sm:text-4xl"
                />
                <p className="mt-1 text-[10px] font-bold tracking-[0.2em] text-cream/65 uppercase">
                  {s.label}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 sm:max-lg:pr-44">
            <button
              onClick={() => go(-1)}
              aria-label="Previous slide"
              className="glass-dark flex h-11 w-11 items-center justify-center rounded-full text-cream transition duration-300 hover:-translate-y-0.5 hover:scale-110 hover:border-gold/70 hover:text-gold-light active:scale-95"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="font-display text-sm font-semibold tabular-nums">
              {String(index + 1).padStart(2, "0")}
              <span className="text-cream/50"> / {String(SLIDES.length).padStart(2, "0")}</span>
            </span>
            <div className="flex items-center gap-2">
              {SLIDES.map((s, i) => (i === index || i === (index + 1) % SLIDES.length) && (
                <button
                  key={s.titleLead}
                  onClick={() => goTo(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === index}
                  className="group flex min-h-11 min-w-11 items-center justify-center"
                >
                  <span
                    className={`relative block h-1.5 overflow-hidden rounded-full transition-[transform,background-color,border-color,box-shadow,width] duration-500 ${
                      i === index ? "w-16 bg-[#0d4a34]/25" : "w-7 bg-[#0d4a34]/25 group-hover:bg-[#0d4a34]/50"
                    }`}
                  >
                    {i === index && (
                      <span
                        className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-lime-pop to-gold"
                        key={index} style={{ animation: paused || reduced ? "none" : `hero-progress ${SLIDE_MS}ms linear forwards`, width: paused || reduced ? "100%" : undefined }}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
            <button
              onClick={() => go(1)}
              aria-label="Next slide"
              className="glass-dark flex h-11 w-11 items-center justify-center rounded-full text-cream transition duration-300 hover:-translate-y-0.5 hover:scale-110 hover:border-gold/70 hover:text-gold-light active:scale-95"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <a
              href="#categories"
              className="group ml-auto hidden min-h-11 items-center gap-2.5 text-[11px] font-bold tracking-[0.24em] text-cream/70 uppercase transition hover:text-gold-light sm:inline-flex"
            >
              Scroll to explore
              <span className="animate-bounce-soft flex h-11 w-11 items-center justify-center rounded-full border border-[#c9a227]/30 bg-[#0d4a34]/5 backdrop-blur transition group-hover:scale-110 group-hover:border-gold/70">
                <ChevronDown className="h-4.5 w-4.5" />
              </span>
            </a>
          </div>
        </motion.div>
      </motion.div>

      {/* Hero scroll progress: bottom bar + side rail on very wide screens */}
      <motion.div
        style={{ scaleX: scrollBar }}
        className="absolute inset-x-0 bottom-0 z-20 h-1 origin-left bg-gradient-to-r from-lime-pop via-gold to-gold-light"
        aria-hidden
      />
      <div
        className="absolute top-1/2 right-5 z-20 hidden h-44 w-1 -translate-y-1/2 overflow-hidden rounded-full bg-[#0d4a34]/20 2xl:block"
        aria-hidden
      >
        <motion.div
          style={{ scaleY: scrollBar }}
          className="h-full w-full origin-top rounded-full bg-gradient-to-b from-lime-pop via-gold to-gold-light"
        />
      </div>
    </section>
  );
}

/* -------------------------------- Marquee -------------------------------- */

const MARQUEE_ITEMS = [
  { icon: Truck, label: "Same-day delivery" },
  { icon: Leaf, label: "Farm fresh daily" },
  { icon: BadgePercent, label: "Weekly special offers" },
  { icon: Wallet, label: "Cash on Delivery" },
  { icon: ShieldCheck, label: "Quality checked" },
  { icon: CreditCard, label: "Secure card payment" },
  { icon: Sprout, label: "Local partner stores" },
  { icon: Star, label: "Loved by families" },
];

function Marquee() {
  const reduced = useReducedMotion();
  return (
    <section
      className="mesh-emerald group relative overflow-hidden py-5"
    >
      <div className="animate-gradient-pan -mx-4 -rotate-1 bg-gradient-to-r from-gold-deep via-gold-light to-lime-pop bg-[length:200%_auto] py-3.5 shadow-[0_20px_45px_-18px_rgb(224_170_18/0.75)]">
        <div
          className={`flex w-max group-hover:[animation-play-state:paused] ${
            reduced ? "" : "animate-marquee"
          } [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]`}
        >
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
              {MARQUEE_ITEMS.map((item) => (
                <span key={`${copy}-${item.label}`} className="flex items-center">
                  <span className="flex items-center gap-2.5 px-7 text-xs font-extrabold tracking-[0.24em] whitespace-nowrap text-[#f2f5dc] uppercase transition duration-300 hover:scale-110">
                    <item.icon className="h-4.5 w-4.5" />
                    {item.label}
                  </span>
                  <Sprout className="h-4 w-4 text-[#f2f5dc]/60" aria-hidden />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Sections ------------------------------- */

/* Bento spans, cycled by index so any category count still tiles cleanly. */
const BENTO_SPANS = [
  "col-span-2 row-span-2",
  "row-span-2",
  "",
  "",
  "col-span-2",
  "",
  "",
  "col-span-2",
];

/* Vibrant gradient wash per tile, cycled by index. */
const CATEGORY_GRADIENTS = [
  "from-leaf-950/95 via-leaf-700/50 to-lime-pop/30",
  "from-amber-950/95 via-amber-600/50 to-gold-light/35",
  "from-leaf-950/95 via-emerald-700/50 to-gold/30",
  "from-teal-950/95 via-teal-700/50 to-lime-pop/30",
  "from-leaf-950/95 via-lime-700/50 to-gold-light/30",
  "from-orange-950/95 via-amber-700/50 to-yellow-300/30",
  "from-leaf-950/95 via-leaf-600/50 to-lime-pop/35",
  "from-amber-950/95 via-leaf-700/50 to-gold/35",
];

function Categories() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiGet<Category[]>("/api/categories"),
  });

  return (
    <section id="categories" className="mesh-ivory relative overflow-hidden border-y border-gold/30">
      <div
        className="animate-blob pointer-events-none absolute -top-32 right-[8%] h-80 w-80 bg-gold/20 blur-3xl"
        aria-hidden
      />
      <div
        className="animate-blob pointer-events-none absolute bottom-0 left-[4%] h-72 w-72 bg-lime-pop/20 blur-3xl"
        style={{ animationDelay: "5s" }}
        aria-hidden
      />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          eyebrow="Browse the aisles"
          title={
            <>
              Shop by <span className="text-gradient-gold italic">Category</span>
            </>
          }
          subtitle="From farm vegetables to household essentials — find everything your kitchen needs in one basket."
        />
        {isPending ? (
          <div className="grid auto-rows-[8.5rem] grid-flow-dense grid-cols-2 gap-4 sm:auto-rows-[10rem] sm:gap-5 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className={`h-full ${BENTO_SPANS[i % BENTO_SPANS.length]}`} />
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
          <div className="grid auto-rows-[8.5rem] grid-flow-dense grid-cols-2 gap-4 sm:auto-rows-[10rem] sm:gap-5 lg:auto-rows-[11rem] lg:grid-cols-4">
            {data.map((cat, i) => (
              <motion.div
                key={cat._id}
                {...fadeUp}
                transition={{ duration: 0.4, delay: (i % 4) * 0.08, ease: "easeOut" }}
                className={BENTO_SPANS[i % BENTO_SPANS.length]}
              >
                <Link
                  href={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="tilt-card group relative block h-full overflow-hidden rounded-[1.75rem] shadow-card ring-1 ring-gold/30 transition duration-300 hover:-translate-y-1.5 hover:rotate-[-0.4deg] hover:shadow-luxe active:scale-[0.98]"
                >
                  {cat.image ? (
                    <ParallaxImage
                      src={cat.image}
                      alt={cat.name}
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="transition duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <span className="mesh-emerald flex h-full w-full items-center justify-center">
                      <Leaf className="h-12 w-12 text-gold-light/70" />
                    </span>
                  )}
                  <span
                    className={`absolute inset-0 bg-gradient-to-t transition duration-500 group-hover:opacity-90 ${CATEGORY_GRADIENTS[i % CATEGORY_GRADIENTS.length]}`}
                  />
                  {/* Shine sweep on hover */}
                  <span
                    className="pointer-events-none absolute inset-0 -translate-x-[130%] bg-gradient-to-r from-transparent via-[#14503a]/30 to-transparent transition-transform duration-700 group-hover:translate-x-[130%]"
                    aria-hidden
                  />
                  <span className="glass-dark font-display absolute top-4 left-4 rounded-full px-2.5 py-0.5 text-xs font-semibold text-gold-light italic">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#0d4a34]/15 text-cream ring-1 ring-[#c9a227]/30 backdrop-blur transition duration-300 group-hover:rotate-45 group-hover:bg-gold group-hover:text-[#07271d]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                  <span className="absolute right-5 bottom-4 left-5">
                    <span className="font-display block text-xl leading-tight font-semibold text-cream drop-shadow sm:text-2xl">
                      {cat.name}
                    </span>
                    <span className="mt-1 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.2em] text-gold-light uppercase">
                      Shop now
                      <ArrowRight className="h-3.5 w-3.5 transition duration-300 group-hover:translate-x-1.5" />
                    </span>
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function FeaturedProducts() {
  const [carouselRef, carouselProgress, carouselScroll, carouselHandlers] = useCarousel();
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["products", "featured"],
    queryFn: () => apiGet<Product[]>("/api/products?featured=true&limit=8"),
  });

  return (
    <section className="mesh-emerald relative overflow-hidden border-b border-gold/30 text-cream">
      <p
        className="font-display text-outline-cream pointer-events-none absolute -top-6 right-0 hidden text-[10rem] leading-none font-semibold italic select-none xl:block"
        aria-hidden
      >
        fresh
      </p>
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            dark
            align="left"
            eyebrow="Hand-picked for you"
            title={
              <>
                Featured <span className="text-gradient-gold italic">Products</span>
              </>
            }
            subtitle="Our store managers' favourite picks this week — fresh, fairly priced and ready to deliver."
          />
          <div className="mb-12 flex items-center gap-3">
            <CarouselArrows
              dark
              label="featured products"
              onPrev={() => carouselScroll(-1)}
              onNext={() => carouselScroll(1)}
            />
            <Link
              href="/shop"
              className="glass-dark group hidden min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold tracking-wide text-cream uppercase transition duration-300 hover:-translate-y-0.5 hover:scale-[1.03] hover:border-gold hover:bg-gold hover:text-[#07271d] active:scale-95 sm:inline-flex"
            >
              View all products
              <ArrowRight className="h-4 w-4 transition duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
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
          <>
            <div ref={carouselRef} {...carouselHandlers} className={railClass}>
              {data.map((p, i) => (
                <Tilt
                  key={p._id}
                  delay={(i % 4) * 0.09}
                  className="group w-[72%] shrink-0 sm:w-[46%] lg:w-[31.8%] xl:w-[23.9%] [&>*]:h-full"
                >
                  <ProductCard product={p} />
                </Tilt>
              ))}
            </div>
            <CarouselProgress dark progressRef={carouselProgress} />
          </>
        )}
        <div className="mt-10 text-center sm:hidden">
          <LinkButton href="/shop" variant="outline" className="min-h-11 px-7 py-3">
            View All Products <ArrowRight className="h-4 w-4" />
          </LinkButton>
        </div>
      </div>
    </section>
  );
}

function SpecialOffers() {
  const [carouselRef, carouselProgress, carouselScroll, carouselHandlers] = useCarousel();
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["products", "offers"],
    queryFn: () => apiGet<Product[]>("/api/products?offers=true&limit=4"),
  });

  return (
    <section className="aurora-ivory relative overflow-hidden text-[#f2f5dc]">
      <div className="grain-overlay pointer-events-none absolute inset-0 opacity-25" aria-hidden />
      <div
        className="animate-blob pointer-events-none absolute -top-28 left-[10%] h-80 w-80 bg-gold/25 blur-3xl"
        aria-hidden
      />
      <div
        className="animate-blob pointer-events-none absolute right-[6%] -bottom-24 h-72 w-72 bg-lime-pop/20 blur-3xl"
        style={{ animationDelay: "6s" }}
        aria-hidden
      />
      <p
        className="font-display text-outline pointer-events-none absolute -bottom-8 left-0 hidden text-[10rem] leading-none font-semibold italic select-none lg:block"
        aria-hidden
      >
        offers
      </p>
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          eyebrow="Save more this week"
          title={
            <>
              Special <span className="text-gradient-gold italic">Offers</span>
            </>
          }
          subtitle="Limited-time discounts from our partner stores. When the stock is gone, the deal is gone."
        />
        <div className="-mt-4 mb-6 flex justify-end">
          <CarouselArrows
            label="special offers"
            onPrev={() => carouselScroll(-1)}
            onNext={() => carouselScroll(1)}
          />
        </div>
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
          <>
          <div ref={carouselRef} {...carouselHandlers} className={railClass}>
            {data.map((p, i) => {
              const price = effectivePrice(p);
              const pct = Math.round(((p.price - price) / p.price) * 100);
              return (
                <Tilt
                  key={p._id}
                  delay={i * 0.09}
                  className="gradient-border group flex w-[86%] shrink-0 flex-col overflow-hidden rounded-[1.75rem] shadow-card transition-shadow duration-300 hover:shadow-[0_30px_60px_-20px_rgb(163_230_53/0.45)] sm:w-[48%] lg:w-[32%] xl:w-[23.9%]"
                >
                  <span
                    className="animate-gradient-pan absolute inset-x-0 top-0 z-10 h-1 bg-gradient-to-r from-lime-pop via-gold-light to-gold bg-[length:200%_auto]"
                    aria-hidden
                  />
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#0d4a34]">
                    <Link href={`/products/${p._id}`}>
                      <span className="sr-only">{p.name}</span>
                      <ParallaxImage
                        src={p.image}
                        alt=""
                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                        className="transition duration-700 group-hover:scale-110"
                      />
                    </Link>
                    <span className="absolute inset-0 bg-gradient-to-t from-leaf-950/45 via-transparent to-transparent" aria-hidden />
                    <span
                      className="pointer-events-none absolute inset-0 -translate-x-[130%] bg-gradient-to-r from-transparent via-[#14503a]/25 to-transparent transition-transform duration-700 group-hover:translate-x-[130%]"
                      aria-hidden
                    />
                    <span className="animate-bounce-soft absolute top-3 left-3 -rotate-3 rounded-full bg-gradient-to-r from-lime-pop to-gold-light px-3 py-1 text-xs font-extrabold text-[#07271d] shadow-lg shadow-lime-pop/40">
                      Save {pct}%
                    </span>
                    <span className="glass-dark absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-[0.14em] text-gold-light uppercase">
                      <Timer className="h-3 w-3" /> This week only
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[11px] font-bold tracking-[0.18em] text-[#a3e635] uppercase">
                      {p.category} · {p.storeName}
                    </p>
                    <Link href={`/products/${p._id}`}>
                      <h3 className="font-display mt-1.5 line-clamp-2 min-h-12 text-lg leading-snug font-semibold text-[#f2f5dc] transition group-hover:text-[#d9f99d]">
                        {p.name}
                      </h3>
                    </Link>
                    <div className="mt-auto pt-4">
                      <p className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-display text-gradient-gold text-3xl font-semibold">
                          {money(price)}
                        </span>
                        <span className="text-sm text-[#cfe3b8] line-through">
                          {money(p.price)}
                        </span>
                        <span className="text-xs text-[#cfe3b8]">/ {p.unit}</span>
                      </p>
                      <p className="mt-1 text-[11px] font-bold tracking-[0.14em] text-[#f2c230] uppercase">
                        You save {money(p.price - price)} on every {p.unit}
                      </p>
                      <Link
                        href={`/products/${p._id}`}
                        className="btn-shine relative mt-4 flex min-h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-gold-light via-gold to-gold-light bg-[length:200%_auto] px-5 py-2.5 text-sm font-bold text-[#07271d] shadow-[0_16px_34px_-14px_rgba(224,170,18,0.65),inset_0_1px_0_rgba(255,255,255,0.5)] ring-1 ring-[#f7d154]/70 transition duration-500 outline-none hover:-translate-y-0.5 hover:scale-[1.03] hover:bg-right hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#f2c230]/70 active:scale-95"
                      >
                        <ShoppingBasket className="h-4 w-4" /> Shop Now
                      </Link>
                    </div>
                  </div>
                </Tilt>
              );
            })}
          </div>
          <CarouselProgress progressRef={carouselProgress} />
          </>
        )}
        <div className="mt-12 text-center">
          <Link
            href="/shop?offers=true"
            className="btn-shine group relative inline-flex min-h-11 items-center gap-2 overflow-hidden rounded-full border border-gold/70 bg-[#0d4a34]/85 px-7 py-3 text-sm font-bold text-[#f2f5dc] shadow-card backdrop-blur transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-[1.04] hover:border-gold hover:bg-gold hover:text-[#07271d] hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#f2c230]/60 active:scale-95"
          >
            See All Offers
            <ArrowRight className="h-4 w-4 transition duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}

const WHY_CHOOSE = [
  {
    icon: Leaf,
    title: "Fresh and Quality Products",
    text: "Produce is sourced daily from local growers and checked by store managers before it ever reaches your basket.",
    gradient: "from-lime-pop to-leaf-500",
    glow: "group-hover:shadow-[0_24px_50px_-18px_rgb(163_230_53/0.55)]",
  },
  {
    icon: Wallet,
    title: "Affordable Prices",
    text: "Transparent pricing on every item, weekly discounts and coupons — plus free delivery on orders over ৳1,000.",
    gradient: "from-gold-light to-gold-deep",
    glow: "group-hover:shadow-[0_24px_50px_-18px_rgb(242_194_48/0.6)]",
  },
  {
    icon: Truck,
    title: "Fast Home Delivery",
    text: "Order from a nearby store and get your groceries at your door the same day, carefully packed and on time.",
    gradient: "from-lime-pop to-gold-light",
    glow: "group-hover:shadow-[0_24px_50px_-18px_rgb(242_194_48/0.6)]",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment System",
    text: "Pay safely online with card through Stripe, or simply choose Cash on Delivery and pay when your order arrives.",
    gradient: "from-gold-light to-leaf-500",
    glow: "group-hover:shadow-[0_24px_50px_-18px_rgb(163_230_53/0.6)]",
  },
];

function WhyChoose() {
  return (
    <section className="mesh-emerald relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(820px_420px_at_92%_-10%,rgb(242_194_48/0.22),transparent_58%),radial-gradient(700px_460px_at_-10%_110%,rgb(163_230_53/0.18),transparent_60%)]" aria-hidden />
      <div className="grain-overlay pointer-events-none absolute inset-0 opacity-25" aria-hidden />
      <div
        className="animate-blob pointer-events-none absolute top-[20%] left-[45%] h-72 w-72 bg-leaf-500/30 blur-3xl"
        aria-hidden
      />
      <p
        className="font-display text-outline-cream pointer-events-none absolute -bottom-8 left-0 hidden text-[10rem] leading-none font-semibold italic select-none lg:block"
        aria-hidden
      >
        promise
      </p>
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          dark
          eyebrow="The GreenBasket promise"
          title={
            <>
              Why Choose <span className="text-gradient-gold italic">GreenBasket</span>
            </>
          }
          subtitle="We built GreenBasket so weekly grocery shopping feels easy, honest and fresh again."
        />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE.map((item, i) => (
            <Tilt
              key={item.title}
              delay={i * 0.09}
              className={`glass-dark group h-full overflow-hidden rounded-[1.75rem] p-7 transition-shadow duration-300 ${item.glow}`}
            >
              <span
                className={`absolute -top-10 -right-10 h-28 w-28 rounded-full bg-gradient-to-br opacity-20 blur-2xl transition duration-500 group-hover:scale-150 group-hover:opacity-40 ${item.gradient}`}
                aria-hidden
              />
              <span className="font-display absolute top-5 right-6 text-3xl font-semibold text-gold/40 italic">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span
                className={`relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-[#f2f5dc] shadow-lg transition duration-300 group-hover:-rotate-6 group-hover:scale-110 ${item.gradient}`}
              >
                <item.icon className="h-6 w-6" />
              </span>
              <h3 className="font-display relative mt-5 text-xl leading-snug font-semibold text-cream">
                {item.title}
              </h3>
              <span className="relative mt-3 block h-1 w-10 rounded-full bg-gradient-to-r from-lime-pop to-gold transition-[transform,background-color,border-color,box-shadow,width] duration-500 group-hover:w-20" aria-hidden />
              <p className="relative mt-3 text-sm leading-relaxed text-cream/70">{item.text}</p>
            </Tilt>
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
    gradient: "from-lime-pop to-leaf-500",
  },
  {
    icon: MousePointerClick,
    title: "Add to Basket",
    text: "Pick quantities, apply a coupon if you have one, and review your basket before checkout.",
    gradient: "from-gold-light to-gold-deep",
  },
  {
    icon: CreditCard,
    title: "Pay Your Way",
    text: "Check out securely with card via Stripe, or choose Cash on Delivery and pay at your door.",
    gradient: "from-lime-pop to-gold-light",
  },
  {
    icon: PackageCheck,
    title: "Delivered Fresh",
    text: "Track your order from confirmation to your doorstep — fresh, complete and on time.",
    gradient: "from-gold-light to-leaf-500",
  },
];

function HowItWorks() {
  const reduced = useReducedMotion();
  return (
    <section className="mesh-ivory relative overflow-hidden border-b border-gold/20">
      <div
        className="animate-blob pointer-events-none absolute -top-24 left-[12%] h-72 w-72 bg-lime-pop/20 blur-3xl"
        aria-hidden
      />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          eyebrow="Simple from start to finish"
          title={
            <>
              How It <span className="text-gradient-gold italic">Works</span>
            </>
          }
          subtitle="Four easy steps between you and a full kitchen."
        />
        <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Animated connector line (desktop) */}
          <motion.span
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute top-16 right-[12%] left-[12%] hidden h-1 origin-left rounded-full bg-gradient-to-r from-lime-pop via-gold to-gold-light lg:block"
            aria-hidden
          />
          {!reduced && (
            <motion.span
              animate={{ left: ["12%", "86%"], scale: [1, 1.5, 1] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", repeatDelay: 0.6 }}
              className="absolute top-[3.85rem] hidden h-3 w-3 -translate-x-1/2 rounded-full bg-gold shadow-[0_0_18px_6px_rgb(242_194_48/0.55)] lg:block"
              aria-hidden
            />
          )}
          {STEPS.map((step, i) => (
            <Tilt
              key={step.title}
              delay={i * 0.12}
              className="gradient-border group overflow-hidden rounded-[1.75rem] px-6 py-8 text-center shadow-card transition-shadow duration-300 hover:shadow-luxe"
            >
              <span
                className={`relative mx-auto flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-gradient-to-br text-[#f2f5dc] shadow-lg transition duration-300 group-hover:scale-110 ${step.gradient}`}
              >
                <step.icon className="h-7 w-7 transition duration-300 group-hover:-rotate-6" />
                <span className="font-display absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-leaf-900 text-sm font-bold text-gold-light italic ring-2 ring-[#c9a227]">
                  {i + 1}
                </span>
              </span>
              <h3 className="font-display mt-5 text-xl font-semibold text-[#f2f5dc]">
                {step.title}
              </h3>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-[#f2f5dc]/75">
                {step.text}
              </p>
            </Tilt>
          ))}
        </div>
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
    <section className="mesh-emerald relative overflow-hidden border-y border-gold/30 text-cream">
      <div
        className="animate-blob pointer-events-none absolute top-[10%] -right-24 h-80 w-80 bg-gold/20 blur-3xl"
        aria-hidden
      />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading
          dark
          eyebrow="Near you"
          title={
            <>
              Our Partner <span className="text-gradient-gold italic">Stores</span>
            </>
          }
          subtitle="Real neighbourhood stores, managed by real people — now serving you online through GreenBasket."
        />
        {isPending ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-80" />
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
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.map((store, i) => (
              <Tilt
                key={store._id}
                delay={(i % 3) * 0.09}
                className="group flex h-full flex-col overflow-hidden rounded-[2rem] shadow-card ring-1 ring-gold/30 transition-shadow duration-300 hover:shadow-luxe"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#0d4a34]">
                  {store.image ? (
                    <ParallaxImage
                      src={store.image}
                      alt={store.name}
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="transition duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <span className="mesh-emerald flex h-full w-full items-center justify-center">
                      <ShoppingBasket className="h-14 w-14 text-gold-light/70" />
                    </span>
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-leaf-950/85 via-leaf-900/20 to-transparent" aria-hidden />
                  <span
                    className="pointer-events-none absolute inset-0 -translate-x-[130%] bg-gradient-to-r from-transparent via-[#14503a]/25 to-transparent transition-transform duration-700 group-hover:translate-x-[130%]"
                    aria-hidden
                  />
                  <span className="glass-dark absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.2em] text-gold-light uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-lime-pop" aria-hidden />
                    Partner store
                  </span>
                  <h3 className="font-display absolute right-5 bottom-4 left-5 text-2xl leading-tight font-semibold text-cream drop-shadow">
                    {store.name}
                  </h3>
                </div>
                <div className="card-luxe flex flex-1 flex-col p-6">
                  {store.description && (
                    <p className="line-clamp-2 text-sm leading-relaxed text-[#f2f5dc]/75">
                      {store.description}
                    </p>
                  )}
                  <div className="mt-4 space-y-2 text-sm text-[#f2f5dc]/80">
                    {store.address && (
                      <p className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold/15">
                          <MapPin className="h-3.5 w-3.5 text-gold-deep" />
                        </span>
                        {store.address}
                      </p>
                    )}
                    {store.phone && (
                      <p className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lime-pop/20">
                          <Phone className="h-3.5 w-3.5 text-leaf-600" />
                        </span>
                        {store.phone}
                      </p>
                    )}
                  </div>
                  <div className="mt-auto pt-6">
                    <Link
                      href={`/shop?store=${encodeURIComponent(store._id)}`}
                      className="group/btn flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-leaf-600 to-leaf-800 px-5 py-3 text-sm font-bold text-cream shadow-lg shadow-leaf-700/25 transition duration-300 hover:scale-[1.02] hover:from-leaf-500 hover:to-leaf-700 active:scale-95"
                    >
                      Shop from {store.name}
                      <ArrowRight className="h-4 w-4 text-gold-light transition duration-300 group-hover/btn:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </Tilt>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

const STATS = [
  { value: 27, suffix: "+", label: "Fresh products in catalogue" },
  { value: 8, suffix: "", label: "Grocery categories" },
  { value: 60, prefix: "৳", suffix: "", label: "Flat delivery charge" },
  { value: 1000, prefix: "৳", suffix: "+", label: "Free delivery over" },
];

const TESTIMONIALS = [
  {
    name: "Fatema Rahman",
    area: "Mirpur, Dhaka",
    quote:
      "The vegetables arrive fresher than what I used to pick myself at the bazaar, and I save an hour every week. GreenBasket is now my Saturday ritual.",
    rating: 5,
    gradient: "from-lime-pop to-leaf-600",
  },
  {
    name: "Tanvir Hasan",
    area: "Uttara, Dhaka",
    quote:
      "Prices are clear, the weekly offers are genuinely good, and Cash on Delivery makes it easy for my parents to order on their own.",
    rating: 5,
    gradient: "from-gold-light to-gold-deep",
  },
  {
    name: "Sharmin Akter",
    area: "Dhanmondi, Dhaka",
    quote:
      "I ordered rice, eggs and fish in the morning and everything was at my door before lunch — neatly packed and exactly as described.",
    rating: 4,
    gradient: "from-gold-light to-leaf-500",
  },
];

function StatsAndTestimonials() {
  const productCount = useProductCount();
  const [carouselRef, carouselProgress, carouselScroll, carouselHandlers] = useCarousel();
  return (
    <section className="mesh-ivory relative overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <motion.div
          {...fadeUp}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="mesh-emerald relative overflow-hidden rounded-[2.5rem] px-6 py-12 shadow-luxe ring-1 ring-gold/50 sm:px-10"
        >
          <div className="grain-overlay pointer-events-none absolute inset-0 opacity-25" aria-hidden />
          <div
            className="animate-blob pointer-events-none absolute -top-20 right-[15%] h-64 w-64 bg-gold/30 blur-3xl"
            aria-hidden
          />
          <div
            className="animate-blob pointer-events-none absolute -bottom-20 left-[10%] h-64 w-64 bg-lime-pop/25 blur-3xl"
            style={{ animationDelay: "4s" }}
            aria-hidden
          />
          <span
            className="animate-gradient-pan absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-lime-pop via-gold-light to-gold bg-[length:200%_auto]"
            aria-hidden
          />
          <div className="relative grid grid-cols-2 gap-x-4 gap-y-10 text-center lg:grid-cols-4">
            {STATS.map((s, i) => (
              <motion.div
                key={s.label}
                {...fadeUp}
                transition={{ duration: 0.4, delay: i * 0.1, ease: "easeOut" }}
              >
                <CountUp
                  value={i === 0 ? productCount : s.value}
                  prefix={s.prefix ?? ""}
                  suffix={i === 0 ? "" : s.suffix}
                  className="font-display text-gradient-gold inline-block text-[2.6rem] font-semibold tabular-nums italic transition duration-300 hover:scale-110 sm:text-6xl"
                />
                <span className="mx-auto mt-3 block h-1 w-12 rounded-full bg-gradient-to-r from-lime-pop to-gold" aria-hidden />
                <p className="mt-3 text-[11px] font-bold tracking-[0.2em] text-cream/80 uppercase">
                  {s.label}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <div className="mt-20">
          <SectionHeading
            eyebrow="Happy kitchens"
            title={
              <>
                What Our Customers <span className="text-gradient-gold italic">Say</span>
              </>
            }
            subtitle="Real feedback from families who shop with GreenBasket every week."
          />
          <div className="-mt-4 mb-6 flex justify-end">
            <CarouselArrows
              label="customer testimonials"
              onPrev={() => carouselScroll(-1)}
              onNext={() => carouselScroll(1)}
            />
          </div>
          <div ref={carouselRef} {...carouselHandlers} className={railClass}>
            {TESTIMONIALS.map((t, i) => (
              <Tilt
                key={t.name}
                delay={i * 0.1}
                className="gradient-border group flex w-[88%] shrink-0 flex-col overflow-hidden rounded-[2rem] p-7 shadow-card transition-shadow duration-300 hover:shadow-luxe sm:w-[60%] md:w-[48%] lg:w-[32.2%]"
              >
                <Quote
                  className="absolute -top-2 right-5 h-16 w-16 text-gold/15 transition duration-500 group-hover:scale-125 group-hover:text-gold/25"
                  aria-hidden
                />
                <div className="relative flex gap-0.5" role="img" aria-label={`${t.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star
                      key={s}
                      className={`h-4 w-4 transition duration-300 group-hover:-translate-y-0.5 ${
                        s < t.rating ? "fill-gold text-gold" : "text-[#cfe3b8]"
                      }`}
                      style={{ transitionDelay: `${s * 40}ms` }}
                    />
                  ))}
                </div>
                <blockquote className="font-display relative mt-4 flex-1 text-lg leading-relaxed text-[#f2f5dc]/85 italic">
                  “{t.quote}”
                </blockquote>
                <figcaption className="relative mt-6 flex items-center gap-3 border-t border-gold/25 pt-5">
                  <span
                    className={`font-display flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br text-lg font-semibold text-[#f2f5dc] italic ring-2 ring-gold/50 transition duration-300 group-hover:scale-110 ${t.gradient}`}
                  >
                    {t.name.charAt(0)}
                  </span>
                  <span>
                    <span className="font-display block leading-tight font-semibold text-[#f2f5dc]">
                      {t.name}
                    </span>
                    <span className="block text-[11px] font-bold tracking-[0.18em] text-leaf-700/70 uppercase">
                      {t.area}
                    </span>
                  </span>
                </figcaption>
              </Tilt>
            ))}
          </div>
          <CarouselProgress progressRef={carouselProgress} />
        </div>
      </div>
    </section>
  );
}

function Newsletter() {
  const reduced = useReducedMotion();
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (subscribing) return;
    setSubscribing(true);
    try {
      await apiPost("/api/newsletter", { email: value });
      toast.success("You're on the list! Fresh offers will land in your inbox every week.");
      setEmail("");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not subscribe just now. Please try again in a moment.",
      );
    } finally {
      setSubscribing(false);
    }
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#0d4a34] via-[#14503a] to-[#1a6b4a]">
      <div className="relative mx-auto max-w-7xl px-4 pt-4 pb-20 sm:px-6 lg:pb-24">
        <motion.div
          {...fadeUp}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="mesh-emerald relative overflow-hidden rounded-[2.5rem] px-6 py-14 text-center shadow-luxe ring-1 ring-gold/40 sm:px-12 lg:py-16"
        >
          <div className="grain-overlay pointer-events-none absolute inset-0 opacity-25" aria-hidden />
          <div
            className="animate-blob pointer-events-none absolute -top-24 left-[18%] h-72 w-72 bg-gold/30 blur-3xl"
            aria-hidden
          />
          <div
            className="animate-blob pointer-events-none absolute -right-16 -bottom-24 h-72 w-72 bg-lime-pop/25 blur-3xl"
            style={{ animationDelay: "5s" }}
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -right-16 -bottom-24 hidden h-80 w-56 rounded-tl-xl rounded-tr-[4rem] rounded-br-xl rounded-bl-[4rem] border border-gold/30 sm:block"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -top-24 -left-16 hidden h-80 w-56 rotate-180 rounded-tl-xl rounded-tr-[4rem] rounded-br-xl rounded-bl-[4rem] border border-gold/20 sm:block"
            aria-hidden
          />
          <span
            className="animate-gradient-pan absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-lime-pop via-gold-light to-gold bg-[length:200%_auto]"
            aria-hidden
          />
          {[
            { left: "8%", top: "22%", delay: 0 },
            { left: "88%", top: "30%", delay: 1.4 },
            { left: "76%", top: "76%", delay: 2.2 },
            { left: "14%", top: "78%", delay: 0.7 },
          ].map((dot, i) => (
            <motion.span
              key={i}
              className="absolute hidden h-2.5 w-2.5 rounded-full bg-gold-light/70 shadow-[0_0_16px_4px_rgb(242_194_48/0.45)] sm:block"
              style={{ left: dot.left, top: dot.top }}
              animate={reduced ? undefined : { y: [0, -16, 0], scale: [1, 1.35, 1] }}
              transition={{ duration: 5, delay: dot.delay, repeat: Infinity, ease: "easeInOut" }}
              aria-hidden
            />
          ))}
          <div className="relative mx-auto max-w-xl">
            <p className="glass-dark inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-[11px] font-bold tracking-[0.26em] text-gold-light uppercase">
              <Mail className="h-3.5 w-3.5" aria-hidden />
              The weekly harvest letter
            </p>
            <h2 className="font-display mt-5 text-4xl leading-[1.05] font-semibold tracking-tight text-balance text-cream sm:text-5xl">
              Fresh offers, straight to your{" "}
              <span className="text-gradient-gold italic">inbox</span>
            </h2>
            <p className="mt-4 leading-relaxed text-cream/75">
              One short email a week with new discounts, seasonal produce and coupon codes.
              No spam — unsubscribe anytime.
            </p>
            <form
              onSubmit={subscribe}
              className="glass-light mx-auto mt-8 flex max-w-md flex-col gap-2 rounded-[1.75rem] p-2 transition duration-300 focus-within:shadow-[0_0_0_4px_rgb(242_194_48/0.45),0_24px_55px_-20px_rgb(0_0_0/0.6)] sm:flex-row sm:items-center sm:rounded-full"
            >
              <label className="relative flex-1">
                <Mail className="absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-gold-deep" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@email.com"
                  aria-label="Email address"
                  className="min-h-11 w-full rounded-full bg-transparent py-3 pr-4 pl-11 text-sm text-[#f2f5dc] outline-none placeholder:text-[#f2f5dc]/60"
                />
              </label>
              <Magnetic className="shrink-0 max-sm:w-full">
                <button
                  type="submit"
                  disabled={subscribing}
                  className="btn-shine relative glow-lime min-h-11 w-full overflow-hidden rounded-full bg-gradient-to-r from-gold-light via-gold to-gold-light bg-[length:200%_auto] px-7 py-3 text-sm font-bold text-[#07271d] shadow-[0_16px_34px_-14px_rgba(224,170,18,0.65),inset_0_1px_0_rgba(255,255,255,0.5)] ring-1 ring-[#f7d154]/70 transition duration-500 outline-none hover:-translate-y-0.5 hover:scale-[1.04] hover:bg-right focus-visible:ring-4 focus-visible:ring-[#f2c230]/70 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:scale-100 sm:w-auto"
                >
                  {subscribing ? "Subscribing…" : "Subscribe"}
                </button>
              </Magnetic>
            </form>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <Marquee />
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
