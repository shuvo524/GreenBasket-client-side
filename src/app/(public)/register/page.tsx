"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "motion/react";
import { Check, Eye, EyeOff, ImageIcon, Leaf, Loader2, Lock, Mail, ShoppingBasket, Sparkles, Store, Truck, User, X } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { signIn, signOut, signUp } from "@/lib/auth-client";
import { Button, Field, inputClass, LoadingBlock } from "@/components/ui";

const schema = z.object({
  name: z.string().min(2, "Please enter your full name"),
  email: z.string().email("Enter a valid email address"),
  image: z.string().url("Enter a valid photo URL").or(z.literal("")),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .regex(/[A-Z]/, "Password must contain an uppercase letter")
    .regex(/[a-z]/, "Password must contain a lowercase letter"),
  role: z.enum(["customer", "manager"]),
});
type FormValues = z.infer<typeof schema>;

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z" />
      <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z" />
      <path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z" />
      <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z" />
    </svg>
  );
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCallback = searchParams.get("callbackUrl");
  const callbackUrl =
    rawCallback &&
    rawCallback.startsWith("/") &&
    !rawCallback.startsWith("//") &&
    !rawCallback.includes("\\") &&
    !rawCallback.startsWith("/login") &&
    !rawCallback.startsWith("/register")
      ? rawCallback
      : null;
  const qc = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", image: "", password: "", role: "customer" },
  });

  const password = watch("password") || "";
  const role = watch("role");
  const checks = [
    { label: "At least 6 characters", ok: password.length >= 6 },
    { label: "One uppercase letter (A–Z)", ok: /[A-Z]/.test(password) },
    { label: "One lowercase letter (a–z)", ok: /[a-z]/.test(password) },
  ];
  const passwordValid = checks.every((c) => c.ok);

  async function onSubmit(values: FormValues) {
    if (!passwordValid) {
      toast.error("Please fix your password: it needs an uppercase letter, a lowercase letter and at least 6 characters.");
      return;
    }
    // role is the only additional field accepted at sign-up; the inferred
    // client type marks every additional field required, hence the cast.
    const { error } = await signUp.email({
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      image: values.image.trim() || undefined,
      role: values.role,
    } as Parameters<typeof signUp.email>[0]);
    if (error) {
      toast.error(error.message || "Registration failed. Please try again.");
      return;
    }
    // Spec: after registering, the user signs in from the login page.
    await signOut().catch(() => undefined);
    qc.clear();
    toast.success("Account created successfully! Please login to continue.");
    const loginParams = new URLSearchParams({ email: values.email.trim() });
    if (callbackUrl) loginParams.set("callbackUrl", callbackUrl);
    router.push(`/login?${loginParams.toString()}`);
  }

  async function onGoogle() {
    setGoogleBusy(true);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: callbackUrl || "/dashboard",
    });
    if (error) {
      setGoogleBusy(false);
      toast.error(error.message || "Google sign-up failed. Please try again.");
    }
  }

  const roleOptions = [
    {
      value: "customer" as const,
      title: "Normal User",
      text: "Shop groceries from local stores",
      icon: <ShoppingBasket className="h-5 w-5" />,
    },
    {
      value: "manager" as const,
      title: "Store Manager",
      text: "Open a store and sell your products",
      icon: <Store className="h-5 w-5" />,
    },
  ];

  return (
    <section className="relative isolate overflow-hidden px-3.5 py-8 min-[420px]:px-4 sm:px-6 sm:py-12 lg:py-20">
      <Image
        src="https://images.unsplash.com/photo-1488459716781-31db52582fe9?q=70&w=1200&auto=format&fit=crop"
        alt="Colourful fresh vegetables at a market"
        fill
        priority
        sizes="100vw"
        className="animate-ken-burns -z-20 object-cover"
      />
      <span className="absolute inset-0 -z-10 bg-gradient-to-br from-[#0e4231]/82 via-[#14503a]/62 to-[#65a30d]/52" />
      <span className="grain-overlay pointer-events-none absolute inset-0 -z-10" />
      <span className="animate-blob pointer-events-none absolute -top-24 -right-20 h-96 w-96 bg-[#E3B341]/30 blur-3xl" />
      <span className="animate-blob pointer-events-none absolute -bottom-28 -left-24 h-[26rem] w-[26rem] bg-[#A3E635]/30 blur-3xl [animation-delay:-6s]" />
      <span className="glass-dark animate-float-y absolute top-24 left-[6%] hidden items-center gap-2 rounded-full px-4 py-2.5 text-[11px] font-black tracking-[0.16em] text-[#D9F99D] uppercase xl:inline-flex">
        <Leaf className="h-4 w-4 text-[#A3E635]" /> Shop fresh
      </span>
      <span className="glass-dark animate-float-y absolute right-[6%] bottom-28 hidden items-center gap-2 rounded-full px-4 py-2.5 text-[11px] font-black tracking-[0.16em] text-[#FAF6EE] uppercase [animation-delay:-2.5s] xl:inline-flex">
        <Truck className="h-4 w-4 text-[#E3B341]" /> Sell fresh, deliver fast
      </span>
      <motion.div
        initial={{ y: 34, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
        className="glass-light shadow-gold group relative mx-auto w-full max-w-2xl overflow-hidden rounded-[2rem] p-5 transition-shadow duration-500 focus-within:glow-lime min-[420px]:p-6 sm:rounded-[2.5rem] sm:p-10"
      >
        <span aria-hidden className="pointer-events-none absolute inset-0 z-10 -translate-x-[130%] skew-x-[-18deg] bg-gradient-to-r from-transparent via-[#14503a]/25 to-transparent transition-transform duration-1000 group-hover:translate-x-[130%]" />
        <span className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-[#E3B341]/30 blur-2xl" />
        <div className="relative">
          <p className="flex items-center gap-3 text-[11px] font-black tracking-[0.34em] text-[#f2c230] uppercase before:h-px before:w-8 before:bg-[#C9A227]">
            Join GreenBasket
          </p>
          <h1 className="font-display mt-4 text-[2rem] leading-[1.08] break-words min-[420px]:text-4xl sm:text-5xl font-medium tracking-tight text-[#f2f5dc] sm:text-5xl">
            Create your <span className="text-gradient-gold italic">account</span>
          </h1>
          <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-[#cfe3b8]">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A227]" />
            Shop fresh, or sell fresh — your basket, your choice. Customers order from neighbourhood stores; store managers list products and manage deliveries from one simple dashboard.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#b9d99a]">
            Already have an account?{" "}
            <Link
              href={callbackUrl ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/login"}
              className="inline-flex min-h-11 items-center rounded-full px-1 font-bold text-[#f2f5dc] underline decoration-[#C9A227] decoration-2 underline-offset-4 transition hover:-translate-y-px hover:text-[#f2c230]"
            >
              Login
            </Link>
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-9 grid gap-5" noValidate>
            <Field label="Full name" error={errors.name?.message}>
              <div className="group/field relative">
                <User className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-[#f2c230] transition duration-300 group-focus-within/field:scale-110 group-focus-within/field:text-[#65A30D]" />
                <input {...register("name")} autoComplete="name" placeholder="Your full name" className={`${inputClass} bg-[#0d4a34]/85 min-h-[52px] pl-11 backdrop-blur-md transition hover:-translate-y-px focus:-translate-y-px focus:ring-[#A3E635]/40`} />
              </div>
            </Field>

            <Field label="Email address" error={errors.email?.message}>
              <div className="group/field relative">
                <Mail className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-[#f2c230] transition duration-300 group-focus-within/field:scale-110 group-focus-within/field:text-[#65A30D]" />
                <input {...register("email")} type="email" autoComplete="email" placeholder="name@email.com" className={`${inputClass} bg-[#0d4a34]/85 min-h-[52px] pl-11 backdrop-blur-md transition hover:-translate-y-px focus:-translate-y-px focus:ring-[#A3E635]/40`} />
              </div>
            </Field>

            <Field label="Photo URL (optional)" error={errors.image?.message}>
              <div className="group/field relative">
                <ImageIcon className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-[#f2c230] transition duration-300 group-focus-within/field:scale-110 group-focus-within/field:text-[#65A30D]" />
                <input {...register("image")} type="url" placeholder="https://your-photo-link.jpg" className={`${inputClass} bg-[#0d4a34]/85 min-h-[52px] pl-11 backdrop-blur-md transition hover:-translate-y-px focus:-translate-y-px focus:ring-[#A3E635]/40`} />
              </div>
            </Field>

            <div>
              <Field label="Password" error={errors.password?.message}>
                <div className="group/field relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-[#f2c230] transition duration-300 group-focus-within/field:scale-110 group-focus-within/field:text-[#65A30D]" />
                  <input
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
                    className={`${inputClass} bg-[#0d4a34]/85 min-h-[52px] pr-14 pl-11 backdrop-blur-md transition hover:-translate-y-px focus:-translate-y-px focus:ring-[#A3E635]/40`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-1.5 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-[#b9d99a] transition duration-300 hover:rotate-6 hover:bg-leaf-100 hover:text-[#f2f5dc] active:scale-90"
                  >
                    {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                  </button>
                </div>
              </Field>
              <ul className="mt-3 grid gap-1.5 rounded-2xl min-[520px]:grid-cols-2 border border-[#C9A227]/40 bg-[#0d4a34]/70 px-4 py-3.5 text-xs font-semibold backdrop-blur-md">
                {checks.map((check) => (
                  <li
                    key={check.label}
                    className={`flex min-h-6 items-center gap-2 transition duration-300 ${check.ok ? "translate-x-1 font-bold text-[#d9f99d]" : "text-[#b9d99a]"}`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition duration-300 ${check.ok ? "scale-110 bg-gradient-to-br from-[#0B3D2E] to-[#65A30D] text-[#E8C96A] shadow-card" : "bg-leaf-100 text-[#b9d99a]"}`}
                    >
                      {check.ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                    </span>
                    {check.label}
                  </li>
                ))}
              </ul>
            </div>

            <fieldset>
              <legend className="mb-2.5 text-[11px] font-black tracking-[0.18em] text-[#f2f5dc] uppercase">
                I am joining as
              </legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {roleOptions.map((option) => (
                  <label
                    key={option.value}
                    className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-[1.35rem] border p-4 transition duration-300 focus-within:ring-4 focus-within:ring-[#A3E635]/40 hover:-translate-y-0.5 hover:glow-lime active:scale-[0.98] ${
                      role === option.value
                        ? "glow-lime border-[#A3E635] bg-gradient-to-br from-[#0d4a34]/95 to-[#1a6b4a]/95 ring-2 ring-[#E3B341]/70 backdrop-blur-md"
                        : "border-[#C9A227]/40 bg-[#0d4a34]/70 backdrop-blur-md hover:border-[#C9A227]"
                    }`}
                  >
                    <input
                      {...register("role")}
                      type="radio"
                      value={option.value}
                      className="sr-only"
                    />
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0B3D2E] to-[#65A30D] text-[#FAF6EE] ring-1 ring-[#E3B341]/60">
                      {option.icon}
                    </span>
                    <span>
                      <span className="font-display block text-base font-semibold text-[#f2f5dc]">{option.title}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-[#b9d99a]">{option.text}</span>
                    </span>
                    {role === option.value && (
                      <Check className="ml-auto h-5 w-5 shrink-0 text-[#f2c230]" />
                    )}
                  </label>
                ))}
              </div>
              {errors.role && (
                <span className="mt-1 block text-xs font-medium text-red-300">
                  {errors.role.message}
                </span>
              )}
            </fieldset>

            <Button
              type="submit"
              variant="secondary"
              disabled={isSubmitting}
              className="glow-lime mt-1 min-h-[52px] w-full py-3.5 text-base font-black active:scale-[0.98]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" /> Creating account…
                </>
              ) : (
                "Register"
              )}
            </Button>
            {!passwordValid && password.length > 0 && (
              <p className="-mt-2 text-center text-xs text-[#b9d99a]">
                Complete the password checklist above to enable registration.
              </p>
            )}
          </form>

          <div className="my-7 flex items-center gap-4 text-[10px] font-black tracking-[0.28em] text-[#b9d99a] uppercase">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C9A227]/70" />
            or continue with
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C9A227]/70" />
          </div>

          <button
            type="button"
            onClick={onGoogle}
            disabled={googleBusy}
            className="btn-shine relative flex min-h-[52px] w-full items-center justify-center gap-3 overflow-hidden rounded-full border border-[#C9A227]/60 bg-gradient-to-r from-leaf-50 via-[#14503a] to-[#1a6b4a] px-5 py-3.5 backdrop-blur-md text-sm font-bold tracking-[0.03em] text-[#d9f99d] shadow-[0_14px_30px_-16px_rgba(20,80,58,0.45),inset_0_1px_0_rgba(255,255,255,0.8)] transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-[1.01] hover:border-[#C9A227] hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#E3B341]/60 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:scale-100"
          >
            {googleBusy ? <Loader2 className="h-5 w-5 animate-spin" /> : <GoogleIcon />}
            Continue with Google
          </button>
          <p className="mt-3 text-center text-xs text-[#b9d99a]">
            Google accounts join as Normal Users.
          </p>

          <p className="mt-7 text-center text-sm text-[#b9d99a]">
            Already registered?{" "}
            <Link href="/login" className="inline-flex min-h-11 items-center rounded-full px-1 font-bold text-[#f2f5dc] underline decoration-[#C9A227] decoration-2 underline-offset-4 transition hover:-translate-y-px hover:text-[#f2c230]">
              Login here
            </Link>
          </p>
        </div>
      </motion.div>
    </section>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<LoadingBlock label="Loading registration…" />}>
      <RegisterForm />
    </Suspense>
  );
}
