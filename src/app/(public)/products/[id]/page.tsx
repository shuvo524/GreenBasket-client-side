"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { motion } from "motion/react";
import {
  CheckCircle2,
  ChevronRight,
  Heart,
  MapPin,
  MessageSquareText,
  Minus,
  PackageX,
  Phone,
  Plus,
  ShieldCheck,
  Sparkles,
  ShoppingBasket,
  Star,
  Store as StoreIcon,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import ProductCard from "@/components/product-card";
import SafeImage from "@/components/safe-image";
import {
  Button,
  EmptyState,
  LinkButton,
  ProductGridSkeleton,
  Skeleton,
} from "@/components/ui";
import { addToCartWithConfirm, useCurrentUser, useWishlist } from "@/hooks/use-shop";
import { apiDelete, apiGet, apiPost } from "@/lib/api";
import { formatDate, money } from "@/lib/format";
import {
  effectivePrice,
  type ProductDetails,
  type Review,
  type Store,
} from "@/lib/types";

function Stars({ value, className = "h-4 w-4" }: { value: number; className?: string }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`${className} ${
            i < Math.round(value) ? "fill-[#C9A227] text-[#C9A227]" : "text-[#B9C49A]"
          }`}
        />
      ))}
    </span>
  );
}

function DetailsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <Skeleton className="mb-6 h-5 w-40 max-w-full sm:w-64" />
      <div className="grid gap-6 sm:gap-10 lg:grid-cols-2 lg:gap-14">
        <Skeleton className="aspect-[4/5] w-full rounded-[2rem] lg:rounded-tr-[3.5rem] lg:rounded-bl-[3.5rem]" />
        <div>
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-3 h-10 w-4/5" />
          <Skeleton className="mt-3 h-5 w-48" />
          <Skeleton className="mt-6 h-24 w-full" />
          <Skeleton className="mt-6 h-9 w-56" />
          <Skeleton className="mt-8 h-12 w-full rounded-full" />
        </div>
      </div>
      <div className="mt-14">
        <ProductGridSkeleton count={4} />
      </div>
    </div>
  );
}

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  // Keyed by id: navigating to another product remounts with fresh
  // qty/rating/comment state instead of leaking the previous product's.
  return <ProductDetails key={params.id} id={params.id} />;
}

function ProductDetails({ id }: { id: string }) {
  const router = useRouter();
  const qc = useQueryClient();
  const { user, isPending: sessionPending } = useCurrentUser();
  const { ids: wishlistIds } = useWishlist();

  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [wishlistOverride, setWishlistOverride] = useState<boolean | null>(null);
  const [prefilledFor, setPrefilledFor] = useState<string | null>(null);
  const [galleryView, setGalleryView] = useState(0);

  // Requirement: guests are redirected to Login first when opening a
  // product, then returned to this exact Product Details page after
  // successful login (callbackUrl). Home and Shop stay public.
  useEffect(() => {
    if (!sessionPending && !user) {
      router.replace(
        `/login?callbackUrl=${encodeURIComponent(`/products/${id}`)}`,
      );
    }
  }, [sessionPending, user, id, router]);

  const productQuery = useQuery({
    queryKey: ["product", id],
    queryFn: () => apiGet<ProductDetails>(`/api/products/${id}`),
    enabled: !!user,
  });
  const product = productQuery.data;

  useEffect(() => {
    if (product?.name) document.title = `${product.name} | GreenBasket`;
  }, [product?.name]);

  const storeQuery = useQuery({
    queryKey: ["store", product?.storeId],
    queryFn: () => apiGet<Store>(`/api/stores/${product!.storeId}`),
    enabled: !!product?.storeId,
  });

  // Pre-fill the review form once if this customer already reviewed
  // (editable). Render-adjust pattern: runs once per product+user.
  const prefillKey = product && user ? `${id}:${user.id}` : null;
  if (prefillKey && prefilledFor !== prefillKey) {
    setPrefilledFor(prefillKey);
    const mine = product?.reviews?.find((r) => r.userId === user?.id);
    if (mine) {
      setRating(mine.rating);
      setComment(mine.comment);
    }
  }

  const reviewMutation = useMutation({
    mutationFn: () =>
      apiPost<Review>("/api/reviews", {
        productId: id,
        rating,
        comment: comment.trim(),
      }),
    onSuccess: () => {
      setReviewError("");
      toast.success("Thank you! Your review has been saved.");
      qc.invalidateQueries({ queryKey: ["product", id] });
    },
    onError: (e) => {
      const raw = e instanceof Error ? e.message : "";
      const friendly = /deliver|eligible|purchas|order/i.test(raw)
        ? "You can review this product after an order containing it has been delivered to you. Once your delivery arrives, come back here and your review will be accepted."
        : raw || "Could not save your review. Please try again.";
      setReviewError(friendly);
      toast.error(friendly);
    },
  });

  // Never flash product details to a guest while the session resolves
  // or the login redirect is in flight.
  if (sessionPending || !user || productQuery.isPending)
    return <DetailsSkeleton />;

  if (productQuery.isError || !product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <EmptyState
          title="Product not found"
          message="This product may have been removed, or the GreenBasket server is temporarily unavailable. Please try again, or browse the shop for similar items."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button onClick={() => productQuery.refetch()}>Try Again</Button>
              <LinkButton href="/shop" variant="outline">
                Back to Shop
              </LinkButton>
            </div>
          }
        />
      </div>
    );
  }

  const price = effectivePrice(product);
  const hasDiscount = price < product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - price) / product.price) * 100)
    : 0;
  const outOfStock = product.stock <= 0;
  // Quantity clamped to available stock, derived rather than synced.
  const effectiveQty = Math.min(Math.max(1, qty), Math.max(1, product.stock));
  const wishlisted = wishlistOverride ?? wishlistIds.has(product._id);
  const reviews = product.reviews ?? [];
  const related = (product.related ?? []).slice(0, 4);
  const store = storeQuery.data;

  async function handleAddToCart() {
    if (!product) return;
    if (!user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/products/${product._id}`)}`);
      return;
    }
    if (user.role !== "customer") {
      toast.info("Only customer accounts can order groceries.");
      return;
    }
    setAdding(true);
    const ok = await addToCartWithConfirm(product, effectiveQty);
    if (ok) qc.invalidateQueries({ queryKey: ["cart"] });
    setAdding(false);
  }

  async function toggleWishlist() {
    if (!product) return;
    if (!user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/products/${product._id}`)}`);
      return;
    }
    if (user.role !== "customer") {
      toast.info("Wishlist is available for customer accounts.");
      return;
    }
    setWishlistBusy(true);
    try {
      if (wishlisted) {
        await apiDelete(`/api/wishlist/${product._id}`);
        setWishlistOverride(false);
        toast.success("Removed from wishlist");
      } else {
        await apiPost("/api/wishlist", { productId: product._id });
        setWishlistOverride(true);
        toast.success("Saved to wishlist");
      }
      qc.invalidateQueries({ queryKey: ["wishlist"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Wishlist update failed");
    } finally {
      setWishlistBusy(false);
    }
  }

  function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error("Please write a short comment with your rating.");
      return;
    }
    reviewMutation.mutate();
  }

  return (
    <div className="relative mx-auto max-w-7xl overflow-x-clip px-4 py-8 sm:px-6 lg:py-14">
      <span className="animate-blob pointer-events-none absolute -top-20 right-0 h-72 w-72 bg-[#A3E635]/20 blur-3xl" />
      <span className="animate-blob pointer-events-none absolute top-[42rem] -left-24 h-80 w-80 bg-[#E3B341]/20 blur-3xl [animation-delay:-7s]" />
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="glass-light relative mb-8 inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-0 rounded-[1.75rem] px-4 py-1.5 sm:mb-10 sm:rounded-full sm:px-5 text-[11px] font-black tracking-[0.16em] text-[#cfe3b8] uppercase">
        <Link href="/" className="inline-flex min-h-11 items-center rounded-full px-1.5 transition hover:-translate-y-px hover:text-[#f2c230]">Home</Link>
        <ChevronRight className="h-3.5 w-3.5 text-[#C9A227]" />
        <Link href="/shop" className="inline-flex min-h-11 items-center rounded-full px-1.5 transition hover:-translate-y-px hover:text-[#f2c230]">Shop</Link>
        <ChevronRight className="h-3.5 w-3.5 text-[#C9A227]" />
        <Link
          href={`/shop?category=${encodeURIComponent(product.category)}`}
          className="inline-flex min-h-11 items-center rounded-full px-1.5 transition hover:-translate-y-px hover:text-[#f2c230]"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-[#C9A227]" />
        <span className="max-w-56 truncate text-[#f2f5dc] normal-case sm:max-w-none">
          {product.name}
        </span>
      </nav>

      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Image gallery */}
        <motion.div
          initial={{ x: -28, y: 12 }}
          animate={{ x: 0, y: 0 }}
          transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative min-w-0 lg:sticky lg:top-28"
        >
          <span className="animate-blob pointer-events-none absolute -inset-6 bg-gradient-to-br from-[#A3E635]/30 via-[#E3B341]/25 to-[#0B3D2E]/20 blur-2xl" />
          <div
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--gx", `${((e.clientX - r.left) / r.width) * 100}%`);
              e.currentTarget.style.setProperty("--gy", `${((e.clientY - r.top) / r.height) * 100}%`);
            }}
            className="card-luxe group relative aspect-[4/5] bg-leaf-100 ring-1 ring-[#C9A227]/50 overflow-hidden rounded-[1.75rem] sm:rounded-[2.2rem] shadow-[0_44px_90px_-42px_rgba(4,23,15,0.85)] lg:rounded-tr-[4rem] lg:rounded-bl-[4rem]">
            <SafeImage
              src={product.image}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className={`object-cover [transform-origin:var(--gx,50%)_var(--gy,50%)] transition duration-[900ms] ease-out group-hover:scale-[1.16] ${
                galleryView === 1 ? "scale-150 object-[50%_30%]" : galleryView === 2 ? "scale-125 object-[50%_75%]" : ""
              }`}
            />
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04170F]/75 via-transparent to-[#0B3D2E]/10" />
            <span className="pointer-events-none absolute inset-0 -translate-x-[120%] bg-gradient-to-r from-transparent via-[#14503a]/30 to-transparent transition-transform duration-700 group-hover:translate-x-[120%]" />
            {hasDiscount && (
              <span className="absolute top-8 -left-12 z-10 w-44 -rotate-45 bg-gradient-to-r from-[#9A7B14] via-[#E3B341] to-[#A3E635] py-2 text-center text-xs font-black tracking-[0.16em] text-[#06231B] uppercase shadow-[0_16px_32px_-14px_rgba(201,162,39,0.95)]">
                {discountPct}% OFF
              </span>
            )}
            <span className="glass-dark absolute bottom-4 left-4 z-10 inline-flex max-w-[calc(100%-2rem)] flex-wrap items-center gap-x-2 gap-y-0.5 rounded-full px-4 py-2 text-sm font-black text-[#FAF6EE] sm:bottom-5 sm:left-5">
              <Star className="h-4 w-4 fill-[#E3B341] text-[#E3B341]" />
              {product.ratingAvg ? product.ratingAvg.toFixed(1) : "New"}
              <span className="text-xs font-semibold text-[#D9F99D]">
                {product.ratingCount ? `· ${product.ratingCount} review${product.ratingCount === 1 ? "" : "s"}` : "· be the first to review"}
              </span>
            </span>
            <span className="glass-dark animate-float-y absolute right-5 bottom-5 z-10 hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-[10px] font-black tracking-[0.14em] text-[#D9F99D] uppercase sm:inline-flex">
              <Sparkles className="h-3.5 w-3.5 text-[#E3B341]" /> {product.category}
            </span>
            {outOfStock && (
              <span className="absolute inset-0 z-10 flex items-center justify-center bg-[#04170F]/65 font-display text-2xl tracking-[0.18em] text-[#FAF6EE] uppercase italic backdrop-blur-[2px]">
                Out of stock
              </span>
            )}
          </div>
          <div className="relative mt-4 flex gap-3" role="group" aria-label="Product photo views">
            {["Full view", "Close-up", "Detail"].map((label, i) => (
              <button
                key={label}
                type="button"
                onClick={() => setGalleryView(i)}
                aria-pressed={galleryView === i}
                aria-label={label}
                className={`relative h-16 min-h-11 min-w-0 flex-1 overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1 hover:glow-lime active:scale-95 sm:h-20 ${
                  galleryView === i ? "glow-lime ring-3 ring-[#A3E635]" : "opacity-80 ring-1 ring-[#C9A227]/50 hover:opacity-100"
                }`}
              >
                <SafeImage
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="160px"
                  className={`object-cover ${i === 1 ? "scale-150 object-[50%_30%]" : i === 2 ? "scale-125 object-[50%_75%]" : ""}`}
                />
                <span className="absolute inset-x-0 bottom-0 bg-[#04170F]/70 py-1 text-[10px] font-black tracking-[0.12em] text-[#FAF6EE] uppercase backdrop-blur-sm">
                  {label}
                </span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Details */}
        <motion.div
          initial={{ x: 28, y: 12 }}
          animate={{ x: 0, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.2, 0.8, 0.2, 1] }}
          className="glass-light shadow-gold relative h-fit min-w-0 overflow-hidden rounded-[1.75rem] p-5 transition-shadow duration-500 focus-within:glow-lime min-[420px]:p-6 sm:rounded-[2.2rem] sm:p-9 lg:sticky lg:top-28"
        >
          <p className="flex items-center gap-3 text-[11px] font-black tracking-[0.32em] text-[#f2c230] uppercase after:h-px after:flex-1 after:bg-[#C9A227]/40">
            {product.category}
          </p>
          <h1 className="font-display mt-4 text-[2rem] leading-[1.08] break-words min-[420px]:text-4xl sm:text-5xl font-medium tracking-tight text-[#f2f5dc] sm:text-5xl">
            {product.name}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[#b9d99a]">
            <Stars value={product.ratingAvg ?? 0} />
            <span className="font-display text-lg font-semibold text-[#f2f5dc]">
              {product.ratingAvg ? product.ratingAvg.toFixed(1) : "No ratings yet"}
            </span>
            {product.ratingCount ? (
              <span>
                ({product.ratingCount} review{product.ratingCount === 1 ? "" : "s"})
              </span>
            ) : null}
            <span aria-hidden>·</span>
            <span>Sold per {product.unit}</span>
          </div>

          <p className="mt-6 border-t border-[#C9A227]/30 pt-6 text-[1.02rem] leading-relaxed text-[#cfe3b8]">{product.description}</p>

          <div className="mt-7 flex flex-wrap items-baseline gap-x-3 gap-y-2">
            <span className="font-display text-gradient-gold text-4xl leading-none font-bold min-[420px]:text-5xl">{money(price)}</span>
            {hasDiscount && (
              <>
                <span className="font-display text-2xl text-[#b9d99a] line-through decoration-[#C9A227]/70">
                  {money(product.price)}
                </span>
                <span className="rounded-full bg-gradient-to-r from-[#65a30d] to-[#F6D365]/80 px-3 py-1.5 text-[11px] font-black tracking-[0.08em] text-[#d9f99d] uppercase ring-1 ring-[#A3E635]/60">
                  Save {money(product.price - price)} ({discountPct}%)
                </span>
              </>
            )}
            <span className="text-[11px] font-bold tracking-[0.14em] text-[#b9d99a] uppercase">/ {product.unit}</span>
          </div>

          <p className="mt-4 flex items-center gap-2 text-[12px] font-black tracking-[0.12em] uppercase">
            {outOfStock ? (
              <>
                <PackageX className="h-4.5 w-4.5 text-[#fca5a5]" />
                <span className="text-[#fca5a5]">Out of stock — check back soon</span>
              </>
            ) : product.stock <= 5 ? (
              <>
                <CheckCircle2 className="h-4.5 w-4.5 text-[#C9A227]" />
                <span className="text-[#f2c230]">
                  Hurry — only {product.stock} {product.unit} left in stock
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4.5 w-4.5 text-[#d9f99d]" />
                <span className="text-[#d9f99d]">In stock ({product.stock} available)</span>
              </>
            )}
          </p>

          {/* Store info */}
          <div className="mt-7 rounded-[1.5rem] border border-[#C9A227]/40 bg-gradient-to-br from-[#0d4a34]/90 via-leaf-50/95 to-[#1a6b4a]/90 p-5 shadow-inner backdrop-blur-md">
            <p className="font-display flex items-center gap-2.5 text-lg font-semibold text-[#f2f5dc]">
              <StoreIcon className="h-5 w-5 text-[#C9A227]" /> {product.storeName}
            </p>
            {(store?.address || store?.phone) && (
              <div className="mt-2.5 space-y-1.5 text-sm text-[#b9d99a]">
                {store.address && (
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-[#f2c230]" /> {store.address}
                  </p>
                )}
                {store.phone && (
                  <p className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0 text-[#f2c230]" /> {store.phone}
                  </p>
                )}
              </div>
            )}
            <div className="mt-4 grid gap-2.5 border-t border-[#C9A227]/30 pt-4 text-[13px] font-semibold text-[#cfe3b8] sm:grid-cols-2">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-4 w-4 shrink-0 text-[#C9A227]" /> Delivery ৳60 · free over ৳1,000
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#C9A227]" /> Secure card payment or Cash on Delivery
              </span>
            </div>
          </div>

          {/* Quantity + actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="glass-light inline-flex items-center rounded-full">
              <button type="button"
                onClick={() => setQty(Math.max(1, effectiveQty - 1))}
                disabled={effectiveQty <= 1 || outOfStock}
                aria-label="Decrease quantity"
                className="flex h-12 w-12 items-center justify-center rounded-full text-[#f2f5dc] transition duration-300 hover:bg-[#14503a] hover:text-[#E8C96A] focus-visible:ring-4 focus-visible:ring-[#e3b341]/60 outline-none active:scale-90 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#f2f5dc]"
              >
                <Minus className="h-4.5 w-4.5" />
              </button>
              <span className="font-display min-w-10 text-center text-xl font-semibold text-[#f2f5dc]" aria-live="polite">
                {effectiveQty}
              </span>
              <button type="button"
                onClick={() => setQty(Math.min(product.stock, effectiveQty + 1))}
                disabled={effectiveQty >= product.stock || outOfStock}
                aria-label="Increase quantity"
                className="flex h-12 w-12 items-center justify-center rounded-full text-[#f2f5dc] transition duration-300 hover:bg-[#14503a] hover:text-[#E8C96A] focus-visible:ring-4 focus-visible:ring-[#e3b341]/60 outline-none active:scale-90 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[#f2f5dc]"
              >
                <Plus className="h-4.5 w-4.5" />
              </button>
            </div>

            <Button
              onClick={handleAddToCart}
              disabled={outOfStock || adding}
              variant="secondary"
              className="glow-lime min-h-12 w-full min-w-0 flex-1 px-6 py-3.5 text-base font-black active:scale-[0.98] min-[560px]:w-auto min-[560px]:min-w-48 sm:flex-none"
            >
              <ShoppingBasket className="h-5 w-5" />
              {outOfStock
                ? "Out of Stock"
                : adding
                  ? "Adding…"
                  : `Add to Cart · ${money(price * effectiveQty)}`}
            </Button>

            <button type="button"
              onClick={toggleWishlist}
              disabled={wishlistBusy}
              aria-pressed={wishlisted}
              className={`btn-shine relative inline-flex min-h-12 flex-1 items-center justify-center gap-2 overflow-hidden rounded-full border px-6 py-3.5 text-sm font-bold shadow-card outline-none hover:-translate-y-0.5 hover:scale-[1.02] hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#e3b341]/60 active:scale-95 min-[560px]:flex-none tracking-[0.04em] transition duration-300 disabled:opacity-60 ${
                wishlisted
                  ? "border-[#FDA4AF]/70 bg-gradient-to-r from-[#0d4a34] to-[#1a6b4a] text-[#fca5a5] backdrop-blur-md"
                  : "border-[#C9A227]/50 bg-gradient-to-r from-leaf-50 via-[#14503a] to-[#1a6b4a] text-[#cfe3b8] backdrop-blur-md hover:border-[#C9A227] hover:text-[#fca5a5]"
              }`}
            >
              <Heart className={`h-4.5 w-4.5 ${wishlisted ? "fill-[#9B2C2C] text-[#fca5a5]" : ""}`} />
              {wishlisted ? "Wishlisted" : "Wishlist"}
            </button>
          </div>
        </motion.div>
      </div>

      {/* Reviews */}
      <motion.section initial={{ y: 30 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.5 }} className="mesh-emerald relative mt-14 grid gap-10 overflow-hidden rounded-[2rem] px-4 py-10 sm:mt-20 sm:rounded-[2.5rem] sm:px-9 sm:py-12 shadow-[0_44px_90px_-44px_rgba(4,23,15,0.9)] ring-1 ring-[#E3B341]/60 sm:px-9 lg:grid-cols-[1fr_380px] lg:gap-14 lg:px-12">
        <span className="grain-overlay pointer-events-none absolute inset-0" />
        <span className="animate-blob pointer-events-none absolute -top-24 right-10 h-72 w-72 bg-[#A3E635]/20 blur-3xl" />
        <div className="relative">
          <h2 className="font-display flex flex-wrap items-center gap-3 text-3xl font-medium tracking-tight text-[#FAF6EE] sm:text-4xl">
            <MessageSquareText className="h-7 w-7 text-[#C9A227]" />
            Customer Reviews
            <span className="text-lg font-normal text-[#D9F99D] italic">({reviews.length})</span>
          </h2>

          {reviews.length === 0 ? (
            <div className="mt-5">
              <EmptyState
                title="No reviews yet"
                message="Be the first to review this product after your order is delivered — your feedback helps other shoppers and the store."
              />
            </div>
          ) : (
            <ul className="mt-8 space-y-5">
              {reviews.map((review, i) => (
                <motion.li
                  key={review._id}
                  initial={{ y: 12 }}
                  whileInView={{ y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.3, delay: (i % 4) * 0.04 }}
                  className="glass-dark tilt-card rounded-[1.75rem] p-6 transition duration-300 hover:-translate-y-1.5 hover:bg-[#14503a]/60 sm:p-7"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {review.userImage ? (
                        <SafeImage
                          src={review.userImage}
                          alt={review.userName}
                          width={40}
                          height={40}
                          className="h-11 w-11 rounded-full object-cover ring-2 ring-[#E3B341]"
                        />
                      ) : (
                        <span className="font-display flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#C9A227] to-[#A3E635] text-lg font-bold text-[#06231B] ring-2 ring-white/40">
                          {review.userName?.charAt(0).toUpperCase() || "G"}
                        </span>
                      )}
                      <div>
                        <p className="font-display text-lg font-semibold text-[#FAF6EE]">{review.userName}</p>
                        <p className="text-[11px] font-bold tracking-[0.14em] text-[#D9F99D]/80 uppercase">{formatDate(review.createdAt)}</p>
                      </div>
                    </div>
                    <Stars value={review.rating} />
                  </div>
                  <p className="mt-4 leading-relaxed text-[#FAF6EE]/90">{review.comment}</p>
                </motion.li>
              ))}
            </ul>
          )}
        </div>

        {/* Review form */}
        <motion.div initial={{ x: 24 }} whileInView={{ x: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.45 }} className="glass-light shadow-gold relative h-fit min-w-0 rounded-[1.75rem] p-5 transition-shadow duration-500 focus-within:glow-lime sm:p-8 lg:sticky lg:top-28">
          <h3 className="font-display text-2xl font-semibold text-[#f2f5dc]">
            Write a Review
          </h3>
          {!user ? (
            <div className="mt-3">
              <p className="text-sm leading-relaxed text-[#b9d99a]">
                Please log in to write a review. Reviews are open to customers
                whose order containing this product has been delivered.
              </p>
              <LinkButton
                href={`/login?callbackUrl=${encodeURIComponent(`/products/${product._id}`)}`}
                className="mt-4 w-full py-3"
              >
                Login to review
              </LinkButton>
            </div>
          ) : user.role !== "customer" ? (
            <p className="mt-3 text-sm leading-relaxed text-[#b9d99a]">
              Reviews can be written by customer accounts after an order containing this
              product has been delivered.
            </p>
          ) : (
            <form onSubmit={submitReview} className="mt-4">
              <p className="text-[11px] font-black tracking-[0.18em] text-[#f2c230] uppercase">Your rating</p>
              <div className="mt-1.5 flex gap-1" onMouseLeave={() => setHoverRating(0)}>
                {Array.from({ length: 5 }).map((_, i) => {
                  const value = i + 1;
                  const active = value <= (hoverRating || rating);
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      onMouseEnter={() => setHoverRating(value)}
                      aria-label={`Rate ${value} star${value === 1 ? "" : "s"}`}
                      aria-pressed={rating === value}
                      className="grid h-11 w-11 place-items-center rounded-full transition duration-300 hover:-translate-y-1 hover:scale-110 active:scale-90"
                    >
                      <Star
                        className={`h-7 w-7 ${
                          active ? "fill-[#C9A227] text-[#C9A227]" : "text-[#B9C49A]"
                        }`}
                      />
                    </button>
                  );
                })}
                <span className="font-display ml-2 self-center text-lg font-semibold text-[#f2f5dc]">
                  {hoverRating || rating}/5
                </span>
              </div>

              <label className="mt-4 block">
                <span className="mb-2 block text-[11px] font-black tracking-[0.18em] text-[#f2c230] uppercase">
                  Your comment
                </span>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  maxLength={500}
                  placeholder="How was the freshness, quality and delivery?"
                  className="w-full rounded-2xl border border-[#C9A227]/40 bg-[#0d4a34] px-4 py-3.5 text-sm text-[#f2f5dc] outline-none transition placeholder:text-[#b9d99a] hover:border-[#C9A227]/70 focus:border-[#C9A227] focus:bg-leaf-50 focus:ring-4 focus:ring-[#C9A227]/25"
                />
              </label>

              {reviewError && (
                <p role="alert" className="mt-4 rounded-2xl border border-[#C9A227]/50 bg-leaf-50 px-4 py-3 text-sm leading-relaxed text-[#f2c230]">
                  {reviewError}
                </p>
              )}
              <Button
                type="submit"
                disabled={reviewMutation.isPending}
                className="mt-4 w-full py-3"
              >
                {reviewMutation.isPending ? "Saving…" : "Submit Review"}
              </Button>
              <p className="mt-3 text-xs leading-relaxed text-[#b9d99a]">
                Only customers whose order with this product has been delivered can review.
                You can update your review anytime.
              </p>
            </form>
          )}
        </motion.div>
      </motion.section>

      {/* Related products */}
      {related.length > 0 && (
        <motion.section initial={{ y: 28 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.5 }} className="relative mt-14 sm:mt-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-3 flex items-center gap-3 text-[11px] font-black tracking-[0.32em] text-[#f2c230] uppercase before:h-px before:w-8 before:bg-[#C9A227]">
                More from {product.category}
              </p>
              <h2 className="font-display text-[2rem] leading-tight font-medium tracking-tight break-words text-[#f2f5dc] min-[420px]:text-4xl sm:text-5xl">
                You May Also Like
              </h2>
            </div>
            <LinkButton
              href={`/shop?category=${encodeURIComponent(product.category)}`}
              variant="outline"
            >
              View Category
            </LinkButton>
          </div>
          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-4 pt-2 pb-6 min-[420px]:gap-5 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-7 lg:overflow-visible lg:px-0">
            {related.map((p, i) => (
              <motion.div key={p._id} initial={{ y: 24 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "-30px" }} transition={{ duration: 0.4, delay: (i % 4) * 0.06 }} className="w-[82%] max-w-80 shrink-0 snap-start min-[420px]:w-[68%] sm:w-[46%] lg:w-auto lg:max-w-none">
                <ProductCard product={p} index={i} lite />
              </motion.div>
            ))}
          </div>
        </motion.section>
      )}
    </div>
  );
}
