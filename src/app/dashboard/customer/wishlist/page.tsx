"use client";

import { motion } from "motion/react";
import { confirmDialog } from "@/components/confirm-dialog";

import SafeImage from "@/components/safe-image";
import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, Loader2, ShoppingBasket, Star, Store, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiDelete, apiGet, apiPost, ApiError } from "@/lib/api";
import { money } from "@/lib/format";
import { effectivePrice, type Product } from "@/lib/types";
import { Button, Card, EmptyState, LinkButton, PageHeader, Skeleton } from "@/components/ui";

// GET /api/wishlist returns full product documents.
export default function WishlistPage() {
  const qc = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data: items, isLoading, isError, error } = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => apiGet<Product[]>("/api/wishlist"),
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["wishlist"] });
    qc.invalidateQueries({ queryKey: ["cart"] });
  };

  const removeItem = useMutation({
    mutationFn: (productId: string) => apiDelete(`/api/wishlist/${productId}`),
    onSuccess: () => {
      toast.success("Removed from wishlist");
      invalidate();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not remove item"),
    onSettled: () => setBusyId(null),
  });

  async function moveToCart(product: Product) {
    setBusyId(product._id);
    try {
      await apiPost(`/api/wishlist/${product._id}/move-to-cart`);
      toast.success(`${product.name} moved to your cart`);
      invalidate();
    } catch (err) {
      if (err instanceof ApiError && err.code === "DIFFERENT_STORE") {
        // The move-to-cart endpoint has no replaceStore option, so offer to
        // clear the current cart first and then retry the move.
        const ok = await confirmDialog({
          title: "Different store",
          message: `${err.message}\n\nClear the current cart and move this item instead?`,
          confirmText: "Clear cart & move",
          cancelText: "Keep my cart",
        });
        if (ok) {
          try {
            await apiPost("/api/cart/clear");
            await apiPost(`/api/wishlist/${product._id}/move-to-cart`);
            toast.success(`${product.name} moved to your cart`);
            invalidate();
          } catch (err2) {
            toast.error(err2 instanceof Error ? err2.message : "Could not move item to cart");
          }
        } else {
          toast.info(err.message);
        }
      } else {
        toast.error(err instanceof Error ? err.message : "Could not move item to cart");
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <motion.div
      initial={{ y: 20, scale: 0.995 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className="min-w-0"
    >
      <PageHeader
        title="My Wishlist"
        subtitle="Groceries you saved for later. Move them to your cart whenever you are ready."
        action={
          <LinkButton href="/shop" variant="outline">
            <ShoppingBasket className="h-4.5 w-4.5" /> Find more
          </LinkButton>
        }
      />

      {isError && (
        <p className="mb-6 rounded-2xl bg-[#450a0a] px-4 py-3 text-sm font-medium text-red-300">
          {error instanceof Error ? error.message : "Could not load your wishlist."}
        </p>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      ) : !items?.length ? (
        <EmptyState
          title="Your wishlist is empty"
          message="Tap the heart on any product while shopping and it will be saved here for your next order."
          action={
            <LinkButton href="/shop">
              <Heart className="h-4.5 w-4.5" /> Discover products
            </LinkButton>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((product, i) => {
            const price = effectivePrice(product);
            const out = product.stock <= 0;
            const busy = busyId === product._id;
            return (
              <motion.div key={product._id} initial={{ y: 26 }} whileInView={{ y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.4, delay: (i % 3) * 0.07 }} className="flex min-w-0">
              <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! group flex w-full flex-col overflow-hidden rounded-[1.75rem] p-0 transition duration-300 hover:-translate-y-1.5 hover:rotate-[0.4deg] hover:border-[#C6A15B]/70 tilt-card hover:glow-lime">
                <Link href={`/products/${product._id}`} className="relative block aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#0d4a34] to-[#1a6b4a] [&_img]:transition [&_img]:duration-500 group-hover:[&_img]:scale-105">
                  <SafeImage
                    src={product.image}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="object-cover"
                  />
                  {out && (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-sm font-bold tracking-wide text-white uppercase">
                      Out of stock
                    </span>
                  )}
                  <span className="glass-light animate-float-y absolute top-3 right-3 flex h-11 w-11 items-center justify-center rounded-full shadow-card">
                    <Heart className="h-4.5 w-4.5 fill-red-500 text-red-500" />
                  </span>
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs font-semibold tracking-wide text-[#f2c230] uppercase">
                    {product.category}
                  </p>
                  <Link href={`/products/${product._id}`}>
                    <h3 className="mt-1 line-clamp-2 min-h-10 font-semibold text-[#f2f5dc] hover:text-[#f2f5dc]">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="mt-1 flex items-center gap-1 text-xs text-[#cfe3b8]">
                    <Store className="h-3.5 w-3.5" /> {product.storeName} · {product.unit}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-[#cfe3b8]">
                    <Star className="h-3.5 w-3.5 fill-harvest text-harvest" />
                    {product.ratingAvg ? product.ratingAvg.toFixed(1) : "New"}
                    <span className={out ? "text-red-300" : "text-[#f2c230]"}>
                      · {out ? "Unavailable" : product.stock <= 5 ? `Only ${product.stock} left` : "In stock"}
                    </span>
                  </p>
                  <p className="mt-3 flex items-baseline gap-2">
                    <span className="text-gradient-gold font-display text-xl font-semibold">{money(price)}</span>
                    {price < product.price && (
                      <span className="text-sm text-[#b9d99a] line-through">{money(product.price)}</span>
                    )}
                    <span className="text-xs text-[#b9d99a]">/ {product.unit}</span>
                  </p>
                  <div className="mt-auto flex gap-2 pt-4">
                    <Button
                      className="flex-1"
                      disabled={out || busy}
                      onClick={() => moveToCart(product)}
                    >
                      {busy ? (
                        <Loader2 className="h-4.5 w-4.5 animate-spin" />
                      ) : (
                        <ShoppingBasket className="h-4.5 w-4.5" />
                      )}
                      {out ? "Out of Stock" : "Move to Cart"}
                    </Button>
                    <Button
                      variant="outline"
                      disabled={busy}
                      aria-label={`Remove ${product.name} from wishlist`}
                      onClick={() => {
                        setBusyId(product._id);
                        removeItem.mutate(product._id);
                      }}
                      className="border-red-200 text-red-300 hover:bg-[#450a0a]"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </Button>
                  </div>
                </div>
              </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
