"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Heart, ShoppingBasket, Star, Store } from "lucide-react";
import { toast } from "sonner";
import { apiDelete, apiPost } from "@/lib/api";
import { money } from "@/lib/format";
import { effectivePrice, type Product } from "@/lib/types";
import { addToCartWithConfirm, useCurrentUser, useWishlist } from "@/hooks/use-shop";

export default function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const qc = useQueryClient();
  const { user } = useCurrentUser();
  const { ids } = useWishlist();
  const [busy, setBusy] = useState(false);
  const price = effectivePrice(product);
  const hasDiscount = price < product.price;
  const discountPct = hasDiscount
    ? Math.round(((product.price - price) / product.price) * 100)
    : 0;
  const out = product.stock <= 0;
  const wishlisted = ids.has(product._id);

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
    if (ok) qc.invalidateQueries({ queryKey: ["cart"] });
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
    }
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35 }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-leaf-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-leaf-600/10"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-leaf-50">
        <Link href={`/products/${product._id}`} aria-label={product.name}>
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1280px) 33vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        {hasDiscount && (
          <span className="absolute top-3 left-3 rounded-full bg-harvest px-2.5 py-1 text-xs font-bold text-white shadow">
            -{discountPct}%
          </span>
        )}
        {out && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/45 text-sm font-bold tracking-wide text-white uppercase">
            Out of stock
          </span>
        )}
        <button
          onClick={toggleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow transition hover:scale-110"
        >
          <Heart
            className={`h-4.5 w-4.5 ${wishlisted ? "fill-red-500 text-red-500" : "text-stone-500"}`}
          />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold tracking-wide text-leaf-600 uppercase">
          {product.category}
        </p>
        <Link href={`/products/${product._id}`} className="mt-1">
          <h3 className="line-clamp-2 min-h-10 font-semibold text-stone-800 group-hover:text-leaf-700">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 flex items-center gap-1 text-xs text-stone-500">
          <Store className="h-3.5 w-3.5" /> {product.storeName} · {product.unit}
        </p>
        <p className="mt-1 flex items-center gap-1 text-xs text-stone-500">
          <Star className="h-3.5 w-3.5 fill-harvest text-harvest" />
          {product.ratingAvg ? product.ratingAvg.toFixed(1) : "New"}
          {product.ratingCount ? ` (${product.ratingCount})` : ""}
          <span className={out ? "text-red-600" : "text-leaf-600"}>
            · {out ? "Unavailable" : product.stock <= 5 ? `Only ${product.stock} left` : "In stock"}
          </span>
        </p>
        <div className="mt-auto pt-3">
          <p className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-leaf-800">{money(price)}</span>
            {hasDiscount && (
              <span className="text-sm text-stone-400 line-through">{money(product.price)}</span>
            )}
            <span className="text-xs text-stone-400">/ {product.unit}</span>
          </p>
          <button
            onClick={handleAdd}
            disabled={out || busy}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-leaf-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-leaf-700 disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            <ShoppingBasket className="h-4 w-4" />
            {out ? "Out of Stock" : busy ? "Adding…" : "Add to Cart"}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
