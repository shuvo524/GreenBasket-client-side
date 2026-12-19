"use client";

import { motion } from "motion/react";
import { confirmDialog } from "@/components/confirm-dialog";

import SafeImage from "@/components/safe-image";
import Link from "next/link";
import { ArrowRight, Info, Minus, Plus, ShoppingBasket, Store, Trash2, Truck } from "lucide-react";
import { money } from "@/lib/format";
import { useCart, useCartMutations } from "@/hooks/use-shop";
import { Button, Card, EmptyState, LinkButton, PageHeader, Skeleton } from "@/components/ui";

const FREE_DELIVERY_AT = 1000;

export default function MyCartPage() {
  const { data: cart, isLoading, isError, error } = useCart();
  const { updateQty, removeItem, clearCart } = useCartMutations();

  const items = cart?.items ?? [];
  const subtotal = cart?.subtotal ?? 0;
  const deliveryCharge = cart?.deliveryCharge ?? 0;
  const total = cart?.total ?? 0;
  const awayFromFree = Math.max(0, FREE_DELIVERY_AT - subtotal);
  const progress = Math.min(100, (subtotal / FREE_DELIVERY_AT) * 100);
  const busy = updateQty.isPending || removeItem.isPending;

  return (
    <motion.div
      initial={{ y: 20, scale: 0.995 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      className="min-w-0"
    >
      <PageHeader
        title="My Cart"
        subtitle="Review your groceries before checkout. A cart holds items from one store at a time."
      />

      {isError && (
        <p className="mb-6 rounded-2xl bg-[#450a0a] px-4 py-3 text-sm font-medium text-red-300">
          {error instanceof Error ? error.message : "Could not load your cart."}
        </p>
      )}

      {isLoading ? (
        <div className="grid gap-6 xl:grid-cols-3">
          <div className="grid gap-4 xl:col-span-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
          <Skeleton className="h-72" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="Your cart is empty"
          message="Add fresh vegetables, fruits and daily essentials from a local store and they will show up here."
          action={
            <LinkButton href="/shop">
              <ShoppingBasket className="h-4.5 w-4.5" /> Browse the shop
            </LinkButton>
          }
        />
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-3">
          {/* Items */}
          <div className="grid gap-4 xl:col-span-2">
            <p className="glass-light flex items-start gap-2 rounded-2xl px-4 py-3 text-sm text-[#f2f5dc]">
              <Info className="mt-0.5 h-4.5 w-4.5 shrink-0" />
              <span>
                Ordering from <strong>{cart?.storeName}</strong>. Adding a product
                from another store will ask you to clear this cart first.
              </span>
            </p>

            {items.map((item, i) => (
              <motion.div key={item.productId} initial={{ x: -22 }} whileInView={{ x: 0 }} viewport={{ once: true, margin: "-30px" }} transition={{ duration: 0.38, delay: Math.min(i, 4) * 0.06 }} className="min-w-0">
              <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! flex w-full gap-3 rounded-[1.75rem] p-3.5 transition duration-300 hover:-translate-y-1 hover:border-[#C6A15B]/70 tilt-card hover:glow-lime min-[420px]:gap-4 min-[420px]:p-4 sm:p-5">
                <Link
                  href={`/products/${item.productId}`}
                  className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-[#0d4a34] to-[#1a6b4a] ring-1 ring-[#c9a227]/35 min-[420px]:h-24 min-[420px]:w-24 sm:h-28 sm:w-28 [&_img]:transition [&_img]:duration-700 group-hover:[&_img]:scale-110"
                >
                  <SafeImage
                    src={item.image}
                    alt=""
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold tracking-wide text-[#f2c230] uppercase">
                        {item.category}
                      </p>
                      <Link href={`/products/${item.productId}`}>
                        <h3 className="truncate font-semibold text-[#f2f5dc] hover:text-[#f2f5dc]">
                          {item.name}
                        </h3>
                      </Link>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-[#cfe3b8]">
                        <Store className="h-3.5 w-3.5" /> {item.storeName} · {item.unit}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem.mutate(item.productId)}
                      disabled={busy}
                      aria-label={`Remove ${item.name} from cart`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-red-500 transition hover:rotate-6 transition hover:bg-[#450a0a] disabled:opacity-50"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                    <div>
                      <p className="flex items-baseline gap-2">
                        <span className="font-bold text-[#f2f5dc]">{money(item.price)}</span>
                        {item.regularPrice > item.price && (
                          <span className="text-sm text-[#b9d99a] line-through">
                            {money(item.regularPrice)}
                          </span>
                        )}
                        <span className="text-xs text-[#b9d99a]">/ {item.unit}</span>
                      </p>
                      {item.stock <= 5 && (
                        <p className="mt-0.5 text-xs font-medium text-amber-600">
                          Only {item.stock} left in stock
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center rounded-full border border-[#c9a227]/35 bg-[#0d4a34] p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={busy || item.qty <= 1}
                          onClick={() =>
                            updateQty.mutate({ productId: item.productId, qty: item.qty - 1 })
                          }
                          className="flex h-11 w-11 items-center justify-center rounded-full glass-light text-[#f2f5dc] transition duration-300 hover:-translate-y-0.5 hover:scale-110 hover:bg-gradient-to-br hover:from-[#0b3d2e] hover:to-[#65a30d] hover:text-[#f6d365] hover:glow-lime disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-9 text-center font-display text-base font-semibold text-[#f2f5dc]">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={busy || item.qty >= item.stock}
                          onClick={() =>
                            updateQty.mutate({ productId: item.productId, qty: item.qty + 1 })
                          }
                          className="flex h-11 w-11 items-center justify-center rounded-full glass-light text-[#f2f5dc] transition duration-300 hover:-translate-y-0.5 hover:scale-110 hover:bg-gradient-to-br hover:from-[#0b3d2e] hover:to-[#65a30d] hover:text-[#f6d365] hover:glow-lime disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="min-w-20 text-right font-bold text-[#f2f5dc]">
                        {money(item.lineTotal)}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
              </motion.div>
            ))}

            <div className="flex flex-wrap justify-between gap-3">
              <LinkButton href="/shop" variant="outline">
                <ShoppingBasket className="h-4.5 w-4.5" /> Continue shopping
              </LinkButton>
              <Button
                variant="ghost"
                disabled={clearCart.isPending}
                onClick={async () => {
                  if (await confirmDialog({ title: "Clear cart", message: "Clear all items from your cart?", confirmText: "Yes, clear cart", danger: true })) clearCart.mutate();
                }}
              >
                <Trash2 className="h-4.5 w-4.5" /> Clear cart
              </Button>
            </div>
          </div>

          {/* Summary */}
          <Card className="bg-gradient-to-br! from-[#0d4a34]! via-[#14503a]! to-[#1a6b4a]! border-[#c9a227]/40! gradient-border glow-lime min-w-0 xl:sticky xl:top-28">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#f2f5dc]">Order summary</h2>
            <dl className="mt-4 grid gap-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#cfe3b8]">Store</dt>
                <dd className="font-semibold text-[#f2f5dc]">{cart?.storeName}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#cfe3b8]">Total quantity</dt>
                <dd className="font-semibold text-[#f2f5dc]">{cart?.totalQuantity ?? 0} item(s)</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#cfe3b8]">Subtotal</dt>
                <dd className="font-semibold text-[#f2f5dc]">{money(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#cfe3b8]">Delivery charge</dt>
                <dd className={`font-semibold ${deliveryCharge === 0 ? "text-[#f2f5dc]" : "text-[#f2f5dc]"}`}>
                  {deliveryCharge === 0 ? "FREE" : money(deliveryCharge)}
                </dd>
              </div>
            </dl>

            <div className="glass-light mt-5 rounded-2xl px-4 py-3">
              <p className="flex items-center gap-2 text-xs font-semibold text-[#f2f5dc]">
                <Truck className="h-4 w-4" />
                {awayFromFree > 0
                  ? `Add ${money(awayFromFree)} more for free delivery`
                  : "You unlocked free delivery!"}
              </p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#0d4a34]">
                <div
                  className="animate-shimmer h-full rounded-full bg-[linear-gradient(90deg,#0b3d2e,#65a30d,#e3b341,#a3e635)] bg-[length:200%_100%] transition-[transform,background-color,border-color,box-shadow,width] duration-700"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-1.5 text-right text-[11px] text-[#cfe3b8]">
                {money(subtotal)} / {money(FREE_DELIVERY_AT)}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-dashed border-[#c9a227]/35 pt-4">
              <span className="font-semibold text-[#cfe3b8]">Total</span>
              <span className="text-gradient-gold font-display text-3xl font-semibold tracking-tight">{money(total)}</span>
            </div>

            <LinkButton href="/dashboard/customer/checkout" className="mt-5 w-full py-3 text-base">
              Proceed to Checkout <ArrowRight className="h-5 w-5" />
            </LinkButton>
            <p className="mt-3 text-center text-xs text-[#b9d99a]">
              Pay cash on delivery or securely online with card.
            </p>
          </Card>
        </div>
      )}
    </motion.div>
  );
}
