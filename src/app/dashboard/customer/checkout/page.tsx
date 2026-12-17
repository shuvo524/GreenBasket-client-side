"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Banknote, CreditCard, Loader2, MapPin, Phone, ShoppingBasket, Store, TicketPercent, User, X } from "lucide-react";
import { toast } from "sonner";
import { apiGet, apiPost } from "@/lib/api";
import { money } from "@/lib/format";
import type { Order, SessionUser } from "@/lib/types";
import { useCart, useCurrentUser } from "@/hooks/use-shop";
import { Button, Card, EmptyState, Field, inputClass, LinkButton, PageHeader, Skeleton } from "@/components/ui";

const schema = z.object({
  customerName: z.string().min(2, "Please enter the delivery name"),
  phone: z
    .string()
    .min(11, "Enter a valid phone number")
    .regex(/^[0-9+\-\s]+$/, "Phone number can only contain digits"),
  address: z.string().min(10, "Please enter your full delivery address"),
  paymentMethod: z.enum(["COD", "Stripe"]),
});
type FormValues = z.infer<typeof schema>;

interface CouponResult {
  code: string;
  discount: number;
  subtotal: number;
  deliveryCharge: number;
  total: number;
}

interface PlaceOrderResult {
  order: Order;
  checkoutUrl?: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const { user } = useCurrentUser();
  const { data: cart, isLoading } = useCart();
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<CouponResult | null>(null);

  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: () => apiGet<SessionUser>("/api/profile"),
  });

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { customerName: "", phone: "", address: "", paymentMethod: "COD" },
  });

  useEffect(() => {
    reset({
      customerName: profile?.name || user?.name || "",
      phone: profile?.phone || "",
      address: profile?.address || "",
      paymentMethod: "COD",
    });
    // Prefill once profile/user arrive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.name, user?.name]);

  const paymentMethod = watch("paymentMethod");
  const items = cart?.items ?? [];
  const subtotal = cart?.subtotal ?? 0;

  // A coupon is priced against a specific subtotal; drop it if the cart changes.
  useEffect(() => {
    if (coupon && coupon.subtotal !== subtotal) {
      setCoupon(null);
      toast.info("Your cart changed, so the coupon was removed. Please apply it again.");
    }
  }, [coupon, subtotal]);

  const discount = coupon?.discount ?? 0;
  const deliveryCharge = coupon ? coupon.deliveryCharge : (cart?.deliveryCharge ?? 0);
  const total = coupon ? coupon.total : (cart?.total ?? 0);

  const applyCoupon = useMutation({
    mutationFn: (code: string) => apiPost<CouponResult>("/api/coupons/validate", { code }),
    onSuccess: (result) => {
      setCoupon(result);
      setCouponInput("");
      toast.success(`Coupon ${result.code} applied — you saved ${money(result.discount)}`);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Invalid coupon code"),
  });

  const placeOrder = useMutation({
    mutationFn: (values: FormValues) =>
      apiPost<PlaceOrderResult>("/api/orders", {
        customerName: values.customerName.trim(),
        phone: values.phone.trim(),
        address: values.address.trim(),
        paymentMethod: values.paymentMethod,
        ...(coupon ? { couponCode: coupon.code } : {}),
      }),
    onSuccess: (result, values) => {
      if (values.paymentMethod === "Stripe") {
        if (result.checkoutUrl) {
          toast.info("Redirecting to secure card payment…");
          window.location.href = result.checkoutUrl;
          return;
        }
        toast.error("Online payment could not be started. Please try Cash on Delivery.");
        return;
      }
      toast.success(
        `Order ${result.order.orderNumber} placed! Pay ${money(result.order.total)} in cash when it arrives.`,
      );
      qc.invalidateQueries({ queryKey: ["cart"] });
      qc.invalidateQueries({ queryKey: ["my-orders"] });
      qc.invalidateQueries({ queryKey: ["customer-stats"] });
      router.push("/dashboard/customer/my-orders");
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not place your order"),
  });

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Checkout" subtitle="Confirm your delivery details and payment method." />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-96 lg:col-span-2" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div>
        <PageHeader title="Checkout" subtitle="Confirm your delivery details and payment method." />
        <EmptyState
          title="Nothing to check out yet"
          message="Your cart is empty. Add some fresh groceries first, then come back here to place your order."
          action={
            <LinkButton href="/shop">
              <ShoppingBasket className="h-4.5 w-4.5" /> Browse the shop
            </LinkButton>
          }
        />
      </div>
    );
  }

  const paymentOptions = [
    {
      value: "COD" as const,
      title: "Cash on Delivery",
      text: "Pay in cash when your groceries arrive",
      icon: <Banknote className="h-5 w-5" />,
    },
    {
      value: "Stripe" as const,
      title: "Pay Online (Card)",
      text: "Secure card payment via Stripe",
      icon: <CreditCard className="h-5 w-5" />,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Checkout"
        subtitle="Confirm your delivery details and payment method to place the order."
      />

      <form
        onSubmit={handleSubmit((values) => placeOrder.mutate(values))}
        className="grid items-start gap-6 lg:grid-cols-3"
        noValidate
      >
        <div className="grid gap-6 lg:col-span-2">
          {/* Delivery details */}
          <Card>
            <h2 className="font-display flex items-center gap-2 text-xl font-semibold text-leaf-900">
              <MapPin className="h-5 w-5 text-leaf-600" /> Delivery details
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Your name" error={errors.customerName?.message}>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" />
                  <input {...register("customerName")} autoComplete="name" placeholder="Full name" className={`${inputClass} pl-11`} />
                </div>
              </Field>
              <Field label="Contact number" error={errors.phone?.message}>
                <div className="relative">
                  <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" />
                  <input {...register("phone")} autoComplete="tel" placeholder="01XXXXXXXXX" className={`${inputClass} pl-11`} />
                </div>
              </Field>
              <div className="sm:col-span-2">
                <Field label="Delivery address" error={errors.address?.message}>
                  <textarea
                    {...register("address")}
                    rows={3}
                    autoComplete="street-address"
                    placeholder="House, road, area, city — add a landmark if it helps the rider"
                    className={inputClass}
                  />
                </Field>
              </div>
            </div>
          </Card>

          {/* Payment method */}
          <Card>
            <h2 className="font-display flex items-center gap-2 text-xl font-semibold text-leaf-900">
              <CreditCard className="h-5 w-5 text-leaf-600" /> Payment method
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {paymentOptions.map((option) => (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition ${
                    paymentMethod === option.value
                      ? "border-leaf-600 bg-leaf-50"
                      : "border-stone-200 bg-white hover:border-leaf-300"
                  }`}
                >
                  <input {...register("paymentMethod")} type="radio" value={option.value} className="sr-only" />
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-leaf-100 text-leaf-700">
                    {option.icon}
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-leaf-900">{option.title}</span>
                    <span className="mt-0.5 block text-xs text-stone-500">{option.text}</span>
                  </span>
                  <span
                    className={`ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      paymentMethod === option.value ? "border-leaf-600 bg-leaf-600" : "border-stone-300"
                    }`}
                  >
                    {paymentMethod === option.value && <span className="h-2 w-2 rounded-full bg-white" />}
                  </span>
                </label>
              ))}
            </div>
            {paymentMethod === "Stripe" && (
              <p className="mt-3 text-xs text-stone-500">
                You will be redirected to Stripe&apos;s secure checkout to pay by card.
                Test card: 4242 4242 4242 4242.
              </p>
            )}
          </Card>

          {/* Coupon */}
          <Card>
            <h2 className="font-display flex items-center gap-2 text-xl font-semibold text-leaf-900">
              <TicketPercent className="h-5 w-5 text-leaf-600" /> Coupon code
            </h2>
            {coupon ? (
              <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-emerald-50 px-4 py-3">
                <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold tracking-wide text-white">
                  {coupon.code}
                </span>
                <p className="flex-1 text-sm font-medium text-emerald-800">
                  Coupon applied — you save {money(coupon.discount)} on this order.
                </p>
                <button
                  type="button"
                  onClick={() => setCoupon(null)}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  <X className="h-4 w-4" /> Remove
                </button>
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code (e.g. WELCOME10)"
                  className={`${inputClass} flex-1 uppercase`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (couponInput.trim()) applyCoupon.mutate(couponInput.trim());
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={!couponInput.trim() || applyCoupon.isPending}
                  onClick={() => applyCoupon.mutate(couponInput.trim())}
                >
                  {applyCoupon.isPending ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin" /> Checking…
                    </>
                  ) : (
                    "Apply coupon"
                  )}
                </Button>
              </div>
            )}
          </Card>
        </div>

        {/* Summary */}
        <Card className="lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-semibold text-leaf-900">Order summary</h2>
          <p className="mt-1 flex items-center gap-1 text-xs text-stone-500">
            <Store className="h-3.5 w-3.5" /> {cart?.storeName} · {cart?.totalQuantity} item(s)
          </p>

          <ul className="mt-4 grid max-h-64 gap-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3">
                <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-leaf-50">
                  <Image src={item.image} alt={item.name} fill sizes="48px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-stone-800">{item.name}</span>
                  <span className="block text-xs text-stone-500">
                    {money(item.price)} × {item.qty} ({item.unit})
                  </span>
                </span>
                <span className="text-sm font-bold text-leaf-900">{money(item.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <dl className="mt-5 grid gap-2.5 border-t border-dashed border-leaf-200 pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-stone-500">Subtotal</dt>
              <dd className="font-semibold text-stone-800">{money(subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <dt>Coupon discount ({coupon?.code})</dt>
                <dd className="font-semibold">−{money(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-stone-500">Delivery charge</dt>
              <dd className={`font-semibold ${deliveryCharge === 0 ? "text-leaf-700" : "text-stone-800"}`}>
                {deliveryCharge === 0 ? "FREE" : money(deliveryCharge)}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-dashed border-leaf-200 pt-3">
              <dt className="font-semibold text-stone-700">Total payable</dt>
              <dd className="text-2xl font-bold text-leaf-900">{money(total)}</dd>
            </div>
          </dl>

          <Button type="submit" disabled={placeOrder.isPending} className="mt-5 w-full py-3 text-base">
            {placeOrder.isPending ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                {paymentMethod === "Stripe" ? "Starting payment…" : "Placing order…"}
              </>
            ) : paymentMethod === "Stripe" ? (
              <>
                <CreditCard className="h-5 w-5" /> Pay {money(total)} Online
              </>
            ) : (
              <>
                <Banknote className="h-5 w-5" /> Place Order · {money(total)}
              </>
            )}
          </Button>
          <p className="mt-3 text-center text-xs text-stone-400">
            {paymentMethod === "COD"
              ? "No advance payment needed — pay the rider in cash."
              : "Card details are entered on Stripe, never on GreenBasket."}
          </p>
        </Card>
      </form>
    </div>
  );
}
