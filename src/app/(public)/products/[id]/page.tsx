"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { motion } from "motion/react";
import {
  BadgePercent,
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
  ShoppingBasket,
  Star,
  Store as StoreIcon,
  Truck,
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
    <span className="flex gap-0.5" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`${className} ${
            i < Math.round(value) ? "fill-harvest text-harvest" : "text-stone-300"
          }`}
        />
      ))}
    </span>
  );
}

function DetailsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <Skeleton className="mb-6 h-5 w-64" />
      <div className="grid gap-8 lg:grid-cols-2">
        <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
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
  const id = params.id;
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
  const reviewPrefilled = useRef(false);

  // Product details are login-gated: bounce guests to login and come back here.
  useEffect(() => {
    if (!sessionPending && !user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(`/products/${id}`)}`);
    }
  }, [sessionPending, user, id, router]);

  const productQuery = useQuery({
    queryKey: ["product", id],
    queryFn: () => apiGet<ProductDetails>(`/api/products/${id}`),
    enabled: !!user,
  });
  const product = productQuery.data;

  const storeQuery = useQuery({
    queryKey: ["store", product?.storeId],
    queryFn: () => apiGet<Store>(`/api/stores/${product!.storeId}`),
    enabled: !!product?.storeId,
  });

  // Keep quantity inside available stock.
  useEffect(() => {
    if (product) setQty((q) => Math.min(Math.max(1, q), Math.max(1, product.stock)));
  }, [product]);

  // Pre-fill the review form once if this customer already reviewed (editable).
  useEffect(() => {
    if (!product || !user || reviewPrefilled.current) return;
    const mine = product.reviews?.find((r) => r.userId === user.id);
    if (mine) {
      setRating(mine.rating);
      setComment(mine.comment);
    }
    reviewPrefilled.current = true;
  }, [product, user]);

  const reviewMutation = useMutation({
    mutationFn: () =>
      apiPost<Review>("/api/reviews", {
        productId: id,
        rating,
        comment: comment.trim(),
      }),
    onSuccess: () => {
      toast.success("Thank you! Your review has been saved.");
      qc.invalidateQueries({ queryKey: ["product", id] });
    },
    onError: (e) =>
      toast.error(e instanceof Error ? e.message : "Could not save your review."),
  });

  if (sessionPending || !user) return <DetailsSkeleton />;
  if (productQuery.isPending) return <DetailsSkeleton />;

  if (productQuery.isError || !product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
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
  const wishlisted = wishlistIds.has(product._id);
  const reviews = product.reviews ?? [];
  const related = (product.related ?? []).slice(0, 4);
  const store = storeQuery.data;

  async function handleAddToCart() {
    if (!product) return;
    if (user!.role !== "customer") {
      toast.info("Only customer accounts can order groceries.");
      return;
    }
    setAdding(true);
    const ok = await addToCartWithConfirm(product, qty);
    if (ok) qc.invalidateQueries({ queryKey: ["cart"] });
    setAdding(false);
  }

  async function toggleWishlist() {
    if (!product) return;
    if (user!.role !== "customer") {
      toast.info("Wishlist is available for customer accounts.");
      return;
    }
    setWishlistBusy(true);
    try {
      if (wishlisted) {
        await apiDelete(`/api/wishlist/${product._id}`);
        toast.success("Removed from wishlist");
      } else {
        await apiPost("/api/wishlist", { productId: product._id });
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-stone-500">
        <Link href="/" className="font-medium hover:text-leaf-700">Home</Link>
        <ChevronRight className="h-4 w-4 text-stone-300" />
        <Link href="/shop" className="font-medium hover:text-leaf-700">Shop</Link>
        <ChevronRight className="h-4 w-4 text-stone-300" />
        <Link
          href={`/shop?category=${encodeURIComponent(product.category)}`}
          className="font-medium hover:text-leaf-700"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-4 w-4 text-stone-300" />
        <span className="max-w-56 truncate font-semibold text-leaf-800 sm:max-w-none">
          {product.name}
        </span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-leaf-100 bg-leaf-50 shadow-sm"
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          {hasDiscount && (
            <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-harvest px-3.5 py-1.5 text-sm font-bold text-white shadow">
              <BadgePercent className="h-4 w-4" /> {discountPct}% OFF
            </span>
          )}
          {outOfStock && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-base font-bold tracking-wide text-white uppercase">
              Out of stock
            </span>
          )}
        </motion.div>

        {/* Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
        >
          <p className="text-xs font-bold tracking-[0.18em] text-leaf-600 uppercase">
            {product.category}
          </p>
          <h1 className="font-display mt-2 text-3xl leading-tight font-semibold text-leaf-900 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-stone-500">
            <Stars value={product.ratingAvg ?? 0} />
            <span className="font-semibold text-stone-700">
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

          <p className="mt-5 leading-relaxed text-stone-600">{product.description}</p>

          <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-4xl font-bold text-leaf-800">{money(price)}</span>
            {hasDiscount && (
              <>
                <span className="text-xl text-stone-400 line-through">
                  {money(product.price)}
                </span>
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">
                  Save {money(product.price - price)} ({discountPct}%)
                </span>
              </>
            )}
            <span className="text-sm text-stone-400">/ {product.unit}</span>
          </div>

          <p className="mt-3 flex items-center gap-2 text-sm font-semibold">
            {outOfStock ? (
              <>
                <PackageX className="h-4.5 w-4.5 text-red-500" />
                <span className="text-red-600">Out of stock — check back soon</span>
              </>
            ) : product.stock <= 5 ? (
              <>
                <CheckCircle2 className="h-4.5 w-4.5 text-amber-500" />
                <span className="text-amber-600">
                  Hurry — only {product.stock} {product.unit} left in stock
                </span>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4.5 w-4.5 text-leaf-600" />
                <span className="text-leaf-700">In stock ({product.stock} available)</span>
              </>
            )}
          </p>

          {/* Store info */}
          <div className="mt-6 rounded-3xl border border-leaf-100 bg-white p-4 shadow-sm">
            <p className="flex items-center gap-2 font-semibold text-stone-800">
              <StoreIcon className="h-5 w-5 text-leaf-600" /> {product.storeName}
            </p>
            {(store?.address || store?.phone) && (
              <div className="mt-2 space-y-1 text-sm text-stone-500">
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
            )}
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 border-t border-leaf-50 pt-3 text-xs font-medium text-stone-500">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-leaf-600" /> Delivery ৳60 · free over ৳1,000
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-leaf-600" /> Secure card payment or Cash on Delivery
              </span>
            </div>
          </div>

          {/* Quantity + actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-leaf-200 bg-white">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1 || outOfStock}
                aria-label="Decrease quantity"
                className="flex h-11 w-11 items-center justify-center rounded-full text-leaf-700 transition hover:bg-leaf-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="h-4.5 w-4.5" />
              </button>
              <span className="min-w-10 text-center font-bold text-stone-800" aria-live="polite">
                {qty}
              </span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                disabled={qty >= product.stock || outOfStock}
                aria-label="Increase quantity"
                className="flex h-11 w-11 items-center justify-center rounded-full text-leaf-700 transition hover:bg-leaf-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="h-4.5 w-4.5" />
              </button>
            </div>

            <Button
              onClick={handleAddToCart}
              disabled={outOfStock || adding}
              className="min-w-48 flex-1 px-7 py-3 text-base sm:flex-none"
            >
              <ShoppingBasket className="h-5 w-5" />
              {outOfStock
                ? "Out of Stock"
                : adding
                  ? "Adding…"
                  : `Add to Cart · ${money(price * qty)}`}
            </Button>

            <button
              onClick={toggleWishlist}
              disabled={wishlistBusy}
              aria-pressed={wishlisted}
              className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition disabled:opacity-60 ${
                wishlisted
                  ? "border-red-200 bg-red-50 text-red-600"
                  : "border-leaf-200 bg-white text-stone-600 hover:border-red-200 hover:text-red-500"
              }`}
            >
              <Heart className={`h-4.5 w-4.5 ${wishlisted ? "fill-red-500 text-red-500" : ""}`} />
              {wishlisted ? "Wishlisted" : "Wishlist"}
            </button>
          </div>
        </motion.div>
      </div>

      {/* Reviews */}
      <section className="mt-16 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <h2 className="font-display flex items-center gap-2.5 text-2xl font-semibold text-leaf-900">
            <MessageSquareText className="h-6 w-6 text-leaf-600" />
            Customer Reviews
            <span className="text-base font-normal text-stone-400">({reviews.length})</span>
          </h2>

          {reviews.length === 0 ? (
            <div className="mt-5">
              <EmptyState
                title="No reviews yet"
                message="Be the first to review this product after your order is delivered — your feedback helps other shoppers and the store."
              />
            </div>
          ) : (
            <ul className="mt-5 space-y-4">
              {reviews.map((review, i) => (
                <motion.li
                  key={review._id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.35, delay: (i % 4) * 0.05 }}
                  className="rounded-3xl border border-leaf-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {review.userImage ? (
                        <Image
                          src={review.userImage}
                          alt={review.userName}
                          width={40}
                          height={40}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-leaf-600 font-bold text-white">
                          {review.userName?.charAt(0).toUpperCase() || "G"}
                        </span>
                      )}
                      <div>
                        <p className="font-semibold text-stone-800">{review.userName}</p>
                        <p className="text-xs text-stone-400">{formatDate(review.createdAt)}</p>
                      </div>
                    </div>
                    <Stars value={review.rating} />
                  </div>
                  <p className="mt-3 leading-relaxed text-stone-600">{review.comment}</p>
                </motion.li>
              ))}
            </ul>
          )}
        </div>

        {/* Review form */}
        <div className="h-fit rounded-3xl border border-leaf-100 bg-white p-6 shadow-sm lg:sticky lg:top-24">
          <h3 className="font-display text-xl font-semibold text-leaf-900">
            Write a Review
          </h3>
          {user.role !== "customer" ? (
            <p className="mt-3 text-sm leading-relaxed text-stone-500">
              Reviews can be written by customer accounts after an order containing this
              product has been delivered.
            </p>
          ) : (
            <form onSubmit={submitReview} className="mt-4">
              <p className="text-sm font-medium text-stone-600">Your rating</p>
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
                      className="rounded-full p-1 transition hover:scale-115"
                    >
                      <Star
                        className={`h-7 w-7 ${
                          active ? "fill-harvest text-harvest" : "text-stone-300"
                        }`}
                      />
                    </button>
                  );
                })}
                <span className="ml-2 self-center text-sm font-semibold text-stone-600">
                  {hoverRating || rating}/5
                </span>
              </div>

              <label className="mt-4 block">
                <span className="mb-1.5 block text-sm font-medium text-stone-600">
                  Your comment
                </span>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  maxLength={500}
                  placeholder="How was the freshness, quality and delivery?"
                  className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-leaf-500 focus:ring-2 focus:ring-leaf-200"
                />
              </label>

              <Button
                type="submit"
                disabled={reviewMutation.isPending}
                className="mt-4 w-full py-3"
              >
                {reviewMutation.isPending ? "Saving…" : "Submit Review"}
              </Button>
              <p className="mt-3 text-xs leading-relaxed text-stone-400">
                Only customers whose order with this product has been delivered can review.
                You can update your review anytime.
              </p>
            </form>
          )}
        </div>
      </section>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="mb-1 text-xs font-bold tracking-[0.2em] text-leaf-600 uppercase">
                More from {product.category}
              </p>
              <h2 className="font-display text-2xl font-semibold text-leaf-900 sm:text-3xl">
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
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
