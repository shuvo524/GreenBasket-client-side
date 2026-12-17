"use client";

import Image from "next/image";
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
    <div>
      <PageHeader
        title="My Cart"
        subtitle="Review your groceries before checkout. A cart holds items from one store at a time."
      />

      {isError && (
        <p className="mb-6 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error instanceof Error ? error.message : "Could not load your cart."}
        </p>
      )}

      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="grid gap-4 lg:col-span-2">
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
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* Items */}
          <div className="grid gap-4 lg:col-span-2">
            <p className="flex items-start gap-2 rounded-2xl bg-leaf-50 px-4 py-3 text-sm text-leaf-800">
              <Info className="mt-0.5 h-4.5 w-4.5 shrink-0" />
              <span>
                Ordering from <strong>{cart?.storeName}</strong>. Adding a product
                from another store will ask you to clear this cart first.
              </span>
            </p>

            {items.map((item) => (
              <Card key={item.productId} className="flex gap-4 p-4">
                <Link
                  href={`/products/${item.productId}`}
                  className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-leaf-50 sm:h-28 sm:w-28"
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold tracking-wide text-leaf-600 uppercase">
                        {item.category}
                      </p>
                      <Link href={`/products/${item.productId}`}>
                        <h3 className="truncate font-semibold text-stone-800 hover:text-leaf-700">
                          {item.name}
                        </h3>
                      </Link>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-stone-500">
                        <Store className="h-3.5 w-3.5" /> {item.storeName} · {item.unit}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem.mutate(item.productId)}
                      disabled={busy}
                      aria-label={`Remove ${item.name} from cart`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                    <div>
                      <p className="flex items-baseline gap-2">
                        <span className="font-bold text-leaf-800">{money(item.price)}</span>
                        {item.regularPrice > item.price && (
                          <span className="text-sm text-stone-400 line-through">
                            {money(item.regularPrice)}
                          </span>
                        )}
                        <span className="text-xs text-stone-400">/ {item.unit}</span>
                      </p>
                      {item.stock <= 5 && (
                        <p className="mt-0.5 text-xs font-medium text-amber-600">
                          Only {item.stock} left in stock
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center rounded-full border border-leaf-200 bg-white">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={busy || item.qty <= 1}
                          onClick={() =>
                            updateQty.mutate({ productId: item.productId, qty: item.qty - 1 })
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-full text-leaf-700 transition hover:bg-leaf-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold text-leaf-900">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={busy || item.qty >= item.stock}
                          onClick={() =>
                            updateQty.mutate({ productId: item.productId, qty: item.qty + 1 })
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-full text-leaf-700 transition hover:bg-leaf-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="min-w-20 text-right font-bold text-leaf-900">
                        {money(item.lineTotal)}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}

            <div className="flex flex-wrap justify-between gap-3">
              <LinkButton href="/shop" variant="outline">
                <ShoppingBasket className="h-4.5 w-4.5" /> Continue shopping
              </LinkButton>
              <Button
                variant="ghost"
                disabled={clearCart.isPending}
                onClick={() => {
                  if (window.confirm("Clear all items from your cart?")) clearCart.mutate();
                }}
              >
                <Trash2 className="h-4.5 w-4.5" /> Clear cart
              </Button>
            </div>
          </div>

          {/* Summary */}
          <Card className="lg:sticky lg:top-24">
            <h2 className="font-display text-xl font-semibold text-leaf-900">Order summary</h2>
            <dl className="mt-4 grid gap-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-stone-500">Store</dt>
                <dd className="font-semibold text-stone-800">{cart?.storeName}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500">Total quantity</dt>
                <dd className="font-semibold text-stone-800">{cart?.totalQuantity ?? 0} item(s)</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500">Subtotal</dt>
                <dd className="font-semibold text-stone-800">{money(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500">Delivery charge</dt>
                <dd className={`font-semibold ${deliveryCharge === 0 ? "text-leaf-700" : "text-stone-800"}`}>
                  {deliveryCharge === 0 ? "FREE" : money(deliveryCharge)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 rounded-2xl bg-leaf-50 px-4 py-3">
              <p className="flex items-center gap-2 text-xs font-semibold text-leaf-800">
                <Truck className="h-4 w-4" />
                {awayFromFree > 0
                  ? `Add ${money(awayFromFree)} more for free delivery`
                  : "You unlocked free delivery!"}
              </p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-leaf-100">
                <div
                  className="h-full rounded-full bg-leaf-600 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-1.5 text-right text-[11px] text-stone-500">
                {money(subtotal)} / {money(FREE_DELIVERY_AT)}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-dashed border-leaf-200 pt-4">
              <span className="font-semibold text-stone-700">Total</span>
              <span className="text-2xl font-bold text-leaf-900">{money(total)}</span>
            </div>

            <LinkButton href="/dashboard/customer/checkout" className="mt-5 w-full py-3 text-base">
              Proceed to Checkout <ArrowRight className="h-5 w-5" />
            </LinkButton>
            <p className="mt-3 text-center text-xs text-stone-400">
              Pay cash on delivery or securely online with card.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
