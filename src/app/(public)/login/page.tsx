"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "motion/react";
import { BadgePercent, Eye, EyeOff, Leaf, Loader2, Lock, Mail, Sparkles, Truck } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { authClient, signIn, useSession } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/types";
import { Button, Field, inputClass, LoadingBlock } from "@/components/ui";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
type FormValues = z.infer<typeof schema>;

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z"
      />
      <path
        fill="#EA4335"
        d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z"
      />
    </svg>
  );
}

function safeCallback(raw: string | null): string | null {
  if (!raw) return null;
  // Same-site paths only: reject protocol-relative, backslash tricks and
  // auth pages themselves (which would loop a signed-in user on /login).
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return null;
  if (raw.startsWith("/login") || raw.startsWith("/register")) return null;
  return raw;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallback(searchParams.get("callbackUrl"));
  const prefilledEmail = searchParams.get("email") || "";
  const qc = useQueryClient();
  const { data: session, isPending } = useSession();
  const [showPassword, setShowPassword] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: prefilledEmail, password: "" },
  });

  // Already signed in -> go straight to the right place.
  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace(callbackUrl || dashboardPath(session.user.role));
    }
  }, [isPending, session, callbackUrl, router]);

  async function onSubmit(values: FormValues) {
    const { error } = await signIn.email({
      email: values.email.trim(),
      password: values.password,
    });
    if (error) {
      toast.error(error.message || "Login failed. Please check your email and password.");
      return;
    }
    qc.clear(); // never leak a previous account's cached cart/orders
    const { data } = await authClient.getSession();
    toast.success(`Welcome back${data?.user?.name ? `, ${data.user.name.split(" ")[0]}` : ""}!`);
    router.replace(callbackUrl || dashboardPath(data?.user?.role));
    router.refresh();
  }

  async function onGoogle() {
    setGoogleBusy(true);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: callbackUrl || "/dashboard",
    });
    if (error) {
      setGoogleBusy(false);
      toast.error(error.message || "Google login failed. Please try again.");
    }
  }

  if (isPending || session?.user) return <LoadingBlock label="Checking your session…" />;

  return (
    <section className="relative isolate overflow-hidden px-3.5 pt-8 pb-[calc(6rem+env(safe-area-inset-bottom))] min-[420px]:px-4 sm:px-6 sm:py-12 lg:py-20">
      <Image
        src="https://images.unsplash.com/photo-1542838132-92c53300491e?q=70&w=1200&auto=format&fit=crop"
        alt="Fresh groceries at a market stall"
        fill
        priority
        sizes="100vw"
        className="animate-ken-burns -z-20 object-cover"
      />
      <span className="absolute inset-0 -z-10 bg-gradient-to-br from-[#0e4231]/82 via-[#14503a]/62 to-[#65a30d]/52" />
      <span className="grain-overlay pointer-events-none absolute inset-0 -z-10" />
      <span className="animate-blob pointer-events-none absolute -top-24 -left-20 h-96 w-96 bg-[#A3E635]/30 blur-3xl" />
      <span className="animate-blob pointer-events-none absolute -right-24 -bottom-28 h-[26rem] w-[26rem] bg-[#E3B341]/30 blur-3xl [animation-delay:-6s]" />
      <span className="glass-dark animate-float-y absolute top-24 left-[7%] hidden items-center gap-2 rounded-full px-4 py-2.5 text-[11px] font-black tracking-[0.16em] text-[#D9F99D] uppercase xl:inline-flex">
        <Leaf className="h-4 w-4 text-[#A3E635]" /> Fresh from local stores
      </span>
      <span className="glass-dark animate-float-y absolute top-1/3 right-[6%] hidden items-center gap-2 rounded-full px-4 py-2.5 text-[11px] font-black tracking-[0.16em] text-[#FAF6EE] uppercase [animation-delay:-2s] xl:inline-flex">
        <Truck className="h-4 w-4 text-[#E3B341]" /> At your door, fast
      </span>
      <span className="glass-dark animate-float-y absolute bottom-24 left-[9%] hidden items-center gap-2 rounded-full px-4 py-2.5 text-[11px] font-black tracking-[0.16em] text-[#E3B341] uppercase [animation-delay:-3.5s] xl:inline-flex">
        <BadgePercent className="h-4 w-4" /> Weekly special offers
      </span>
      <motion.div
        initial={{ y: 34, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
        className="glass-light shadow-gold group relative mx-auto w-full max-w-xl overflow-hidden rounded-[2rem] p-5 transition-shadow duration-500 focus-within:glow-lime min-[420px]:p-6 sm:rounded-[2.5rem] sm:p-10"
      >
        <span aria-hidden className="pointer-events-none absolute inset-0 z-10 -translate-x-[130%] skew-x-[-18deg] bg-gradient-to-r from-transparent via-[#14503a]/25 to-transparent transition-transform duration-1000 group-hover:translate-x-[130%]" />
        <span className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-[#A3E635]/25 blur-2xl" />
        <div className="relative">
          <p className="flex items-center gap-3 text-[11px] font-black tracking-[0.34em] text-[#f2c230] uppercase before:h-px before:w-8 before:bg-[#C9A227]">
            Welcome back
          </p>
          <h1 className="font-display mt-4 text-[2rem] leading-[1.08] break-words min-[420px]:text-4xl sm:text-5xl font-medium tracking-tight text-[#f2f5dc] sm:text-5xl">
            Login to <span className="text-gradient-gold italic">GreenBasket</span>
          </h1>
          <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-[#cfe3b8]">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A227]" />
            Fresh groceries from local stores, at your door — track orders, manage your cart and reorder weekly essentials in a couple of clicks.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#b9d99a]">
            New here?{" "}
            <Link
              href={callbackUrl ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/register"}
              className="inline-flex min-h-11 items-center rounded-full px-1 font-bold text-[#f2f5dc] underline decoration-[#C9A227] decoration-2 underline-offset-4 transition hover:-translate-y-px hover:text-[#f2c230]"
            >
              Create an account
            </Link>
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-9 grid gap-5" noValidate>
            <Field label="Email address" error={errors.email?.message}>
              <div className="group/field relative">
                <Mail className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-[#f2c230] transition duration-300 group-focus-within/field:scale-110 group-focus-within/field:text-[#65A30D]" />
                <input
                  {...register("email")}
                  type="email"
                  autoComplete="email"
                  placeholder="name@email.com"
                  className={`${inputClass} bg-[#0d4a34]/85 min-h-[52px] pl-11 backdrop-blur-md transition hover:-translate-y-px focus:-translate-y-px focus:ring-[#A3E635]/40`}
                />
              </div>
            </Field>

            <Field label="Password" error={errors.password?.message}>
              <div className="group/field relative">
                <Lock className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-[#f2c230] transition duration-300 group-focus-within/field:scale-110 group-focus-within/field:text-[#65A30D]" />
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Your password"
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

            <div className="flex justify-end pr-14 sm:pr-0">
              <button
                type="button"
                onClick={() =>
                  toast.info(
                    "Forgot your password? Email webdevelopmentlearner27@gmail.com from the address you registered with and we will help you regain access to your account.",
                    { duration: 8000 },
                  )
                }
                className="inline-flex min-h-11 items-center rounded-full px-2 text-sm font-bold text-[#f2f5dc] underline decoration-[#C9A227] decoration-2 underline-offset-4 transition hover:-translate-y-px hover:text-[#f2c230]"
              >
                Forgot Password?
              </button>
            </div>

            <Button type="submit" variant="secondary" disabled={isSubmitting} className="glow-lime mt-1 min-h-[52px] w-full py-3.5 text-base font-black active:scale-[0.98]">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" /> Logging in…
                </>
              ) : (
                "Login"
              )}
            </Button>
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

          <p className="mt-7 text-center text-sm text-[#b9d99a]">
            Don&apos;t have an account?{" "}
            <Link
              href={callbackUrl ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/register"}
              className="inline-flex min-h-11 items-center rounded-full px-1 font-bold text-[#f2f5dc] underline decoration-[#C9A227] decoration-2 underline-offset-4 transition hover:-translate-y-px hover:text-[#f2c230]"
            >
              Register
            </Link>
          </p>
        </div>
      </motion.div>
    </section>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingBlock label="Loading login…" />}>
      <LoginForm />
    </Suspense>
  );
}
