"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { memo, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Check, Eye, Heart, Loader2, ShoppingBasket, Sparkles, Star, Store } from "lucide-react";
import { toast } from "sonner";
import { apiDelete, apiPost } from "@/lib/api";
import { money } from "@/lib/format";
import { effectivePrice, type Product } from "@/lib/types";
import { addToCartWithConfirm, useCurrentUser, useWishlist } from "@/hooks/use-shop";
import SafeImage from "./safe-image";

function ProductCard({ product, index = 0, headingLevel = 3, lite = false }: { product: Product; index?: number; headingLevel?: 2 | 3; lite?: boolean }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const router = useRouter();
  const qc = useQueryClient();
  const { user } = useCurrentUser();
  const { ids, dataUpdatedAt } = useWishlist();
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (addedTimer.current) clearTimeout(addedTimer.current); }, []);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  // Local override applied ONLY after the API confirms the change, so the
  // heart never turns red for a request that later fails.
  const [wishlistOverride, setWishlistOverride] = useState<{
    value: boolean;
    at: number;
  } | null>(null);
  const price = effectivePrice(product);
  const hasDiscount = price < product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - price) / product.price) * 100)
    : 0;
  const out = product.stock <= 0;
  const wishlisted =
    wishlistOverride && wishlistOverride.at === dataUpdatedAt
      ? wishlistOverride.value
      : ids.has(product._id);

  async function handleAdd() {
    if (!user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/products/${product._id}`)}`);
      return;
    }
    if (user.role !== "customer") {
      toast.info("Only customer accounts can order groceries.");
      return;
    }
    setBusy(true);
    const ok = await addToCartWithConfirm(product);
    if (ok) {
      qc.invalidateQueries({ queryKey: ["cart"] });
      setAdded(true);
      if (addedTimer.current) clearTimeout(addedTimer.current);
      addedTimer.current = setTimeout(() => setAdded(false), 1800);
    }
    setBusy(false);
  }

  async function toggleWishlist() {
    if (!user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/products/${product._id}`)}`);
      return;
    }
    if (user.role !== "customer") {
      toast.info("Wishlist is available for customer accounts.");
      return;
    }
    if (wishlistBusy) return;
    setWishlistBusy(true);
    try {
      if (wishlisted) {
        await apiDelete(`/api/wishlist/${product._id}`);
        setWishlistOverride({ value: false, at: dataUpdatedAt });
        toast.success("Removed from wishlist");
      } else {
        await apiPost("/api/wishlist", { productId: product._id });
        setWishlistOverride({ value: true, at: dataUpdatedAt });
        toast.success("Saved to wishlist");
      }
      qc.invalidateQueries({ queryKey: ["wishlist"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Wishlist update failed");
    } finally {
      setWishlistBusy(false);
    }
  }

  return (
    <motion.article
      initial={lite ? false : { y: 26, rotate: index % 2 ? 0.6 : -0.6 }}
      whileInView={lite ? undefined : { y: 0, rotate: 0 }}
      whileHover={lite ? undefined : { y: -6 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: (index % 8) * 0.06, ease: [0.2, 0.8, 0.2, 1] }}
      className={lite
        ? "card-luxe group flex h-full flex-col overflow-hidden rounded-[1.5rem] shadow-[0_6px_16px_-10px_rgba(7,48,35,0.7)] [content-visibility:auto] [contain-intrinsic-size:auto_460px] sm:[contain-intrinsic-size:auto_560px]"
        : "tilt-card card-luxe group flex h-full flex-col overflow-hidden rounded-[1.9rem] shadow-[0_14px_30px_-16px_rgba(20,80,58,0.6),0_0_0_1px_rgba(201,162,39,0.35)] hover:glow-lime"}
    >
      <div className={`relative overflow-hidden bg-leaf-100 ${lite ? "aspect-[4/3]" : "aspect-[4/5]"}`}>
        <Link href={`/products/${product._id}`} className="block h-full">
          <span className="sr-only">{product.name}</span>
          <SafeImage
            src={product.image}
            alt={product.name}
            fill
            sizes={lite ? "(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 290px" : "(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"}
            quality={lite ? 50 : 65}
            className={lite ? "object-cover" : "object-cover transition-transform duration-500 ease-out will-change-transform group-hover:scale-105"}
          />
          <span className="absolute inset-0 bg-gradient-to-t from-[#0a3527]/55 via-transparent to-transparent transition duration-500 group-hover:via-[#14503a]/10" />
          {!lite && <span className="pointer-events-none absolute inset-0 -translate-x-[120%] skew-x-[-14deg] bg-gradient-to-r from-transparent via-[#14503a]/40 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[160%]" />}
          {!lite && <span className="tilt-glare pointer-events-none absolute inset-0" aria-hidden />}
        </Link>
        {hasDiscount && (
          <>
            <span className="absolute top-5 -left-11 z-10 w-36 -rotate-45 bg-gradient-to-r from-[#9A7B14] via-[#E3B341] to-[#A3E635] py-1.5 text-center text-[11px] font-black tracking-[0.16em] text-[#06231B] uppercase shadow-[0_14px_28px_-12px_rgba(201,162,39,0.95)]">
              -{discountPct}% OFF
            </span>
            <span className="glass-dark absolute right-3 bottom-12 z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-black tracking-[0.1em] text-[#D9F99D] uppercase sm:right-4 sm:bottom-14">
              <Sparkles className="h-3 w-3 text-[#E3B341]" /> Deal
            </span>
          </>
        )}
        <span className="glass-dark absolute bottom-3 left-3 z-10 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-black whitespace-nowrap text-[#FAF6EE] sm:bottom-4 sm:left-4 sm:px-3">
          <Star className="h-3.5 w-3.5 fill-[#E3B341] text-[#E3B341]" />
          {product.ratingAvg ? product.ratingAvg.toFixed(1) : "New"}
          {product.ratingCount ? <span className="font-semibold text-[#D9F99D]">({product.ratingCount})</span> : null}
        </span>
        {out && (
          <span className="absolute inset-0 z-10 flex items-center justify-center bg-[#04170F]/65 font-display text-lg tracking-[0.2em] text-[#FAF6EE] uppercase italic">
            Out of stock
          </span>
        )}
        <div className="absolute top-3 right-3 z-20 sm:top-4 sm:right-4 flex flex-col gap-2 transition-transform duration-500 ease-out lg:translate-y-3 lg:group-hover:translate-y-0 lg:group-focus-within:translate-y-0">
          <button type="button"
            onClick={toggleWishlist}
            disabled={wishlistBusy}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={wishlisted}
            className="btn-shine glass-dark relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-110 hover:bg-[#14503a]/70 hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#e3b341]/70 active:scale-90 disabled:cursor-wait disabled:opacity-70"
          >
            {wishlistBusy ? (
              <Loader2 className="h-4.5 w-4.5 animate-spin text-[#D9F99D]" />
            ) : (
              <Heart className={`h-4.5 w-4.5 transition ${wishlisted ? "fill-[#FB7185] text-[#FB7185] scale-110" : "text-[#FAF6EE]"}`} />
            )}
          </button>
          <Link
            href={`/products/${product._id}`}
            aria-label={`Quick view ${product.name}`}
            className="glass-dark hidden h-11 w-11 translate-y-4 items-center justify-center rounded-full text-[#D9F99D] opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100 hover:scale-110 focus-visible:translate-y-0 focus-visible:opacity-100 lg:flex"
          >
            <Eye className="h-4.5 w-4.5" />
          </Link>
        </div>
      </div>
      <div className="relative flex flex-1 flex-col bg-gradient-to-b from-leaf-50 to-leaf-100 p-5 sm:p-6">
        {!lite && <span className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-[#A3E635]/20 blur-2xl" />}
        <p className="relative flex items-center gap-2 text-[10px] font-black tracking-[0.28em] text-[#f2c230] uppercase after:h-px after:flex-1 after:bg-gradient-to-r after:from-[#C9A227]/70 after:to-transparent">
          {product.category}
        </p>
        <Link href={`/products/${product._id}`} className="relative mt-1">
          <Heading className="font-display line-clamp-2 min-h-12 text-[1.15rem] leading-snug font-semibold break-words text-[#f2f5dc] transition group-hover:text-[#f2f5dc]">
            {product.name}
          </Heading>
        </Link>
        <p className="relative mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-relaxed font-semibold tracking-[0.08em] text-[#b9d99a] uppercase">
          <Store className="h-3.5 w-3.5 shrink-0 text-[#C9A227]" />
          <span className="break-words">{product.storeName}</span><span aria-hidden>·</span><span>{product.unit}</span>
        </p>
        <p className="relative mt-2.5 flex items-center gap-2 text-[11px] font-bold tracking-[0.06em] uppercase">
          <span className="relative flex h-2 w-2 shrink-0">
            
            <span className={`relative inline-flex h-2 w-2 rounded-full ${out ? "bg-[#9B2C2C]" : product.stock <= 5 ? "bg-[#E3B341]" : "bg-[#65A30D]"}`} />
          </span>
          <span className={out ? "text-[#fca5a5]" : product.stock <= 5 ? "text-[#f2c230]" : "text-[#a3e635]"}>
            {out ? "Unavailable right now" : product.stock <= 5 ? `Only ${product.stock} left — hurry` : "In stock, ready to deliver"}
          </span>
        </p>
        <div className="relative mt-auto border-t border-[#C9A227]/30 pt-4">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-display text-[1.7rem] leading-none font-bold text-[#f2f5dc]">{money(price)}</span>
            {hasDiscount && (
              <span className="text-sm text-[#b9d99a] line-through decoration-[#C9A227] decoration-2">{money(product.price)}</span>
            )}
            <span className="text-[11px] font-semibold tracking-[0.08em] text-[#b9d99a] uppercase">/ {product.unit}</span>
          </p>
          <button type="button"
            onClick={handleAdd}
            disabled={out || busy}
            aria-live="polite"
            className={`glow-lime relative mt-4 flex min-h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-full ${added ? "bg-gradient-to-r! from-[#65A30D]! to-[#A3E635]! text-[#04170F]!" : ""} bg-[linear-gradient(100deg,#0e4231,#14503a_35%,#2f7d5a_65%,#65a30d)] bg-[length:180%_auto] bg-left px-4 py-3 text-sm font-black tracking-[0.06em] text-[#FAF6EE] uppercase ring-1 ring-[#A3E635]/50 shadow-[0_16px_34px_-14px_rgba(20,80,58,0.6),inset_0_1px_0_rgba(255,255,255,0.25)] outline-none transition-[transform,background-color,border-color,box-shadow,width] duration-500 hover:-translate-y-0.5 hover:scale-[1.01] focus-visible:ring-4 focus-visible:ring-[#e3b341]/70 before:pointer-events-none before:absolute before:inset-0 before:-translate-x-[110%] before:bg-gradient-to-r before:from-transparent before:via-[#14503a]/40 before:to-transparent before:transition-transform before:duration-600 hover:bg-right hover:before:translate-x-[110%] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-none disabled:bg-[#0d4a34] disabled:text-[#b9d99a] disabled:shadow-none disabled:ring-0`}
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : added ? (
              <Check key="added" className="animate-pop-in h-5 w-5" strokeWidth={3} />
            ) : (
              <ShoppingBasket className="h-4 w-4 transition duration-300 group-hover:-rotate-6 group-hover:scale-110" />
            )}
            {out ? "Out of Stock" : busy ? "Adding…" : added ? "Added to cart!" : "Add to Cart"}
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export default memo(ProductCard);
