"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Leaf, Loader2, Lock, Mail } from "lucide-react";
import { toast } from "sonner";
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
  return raw.startsWith("/") && !raw.startsWith("//") ? raw : null;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallback(searchParams.get("callbackUrl"));
  const { data: session, isPending } = useSession();
  const [showPassword, setShowPassword] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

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
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-16">
      <div className="grid overflow-hidden rounded-3xl border border-leaf-100 bg-white shadow-xl shadow-leaf-600/10 lg:grid-cols-2">
        {/* Image side */}
        <div className="relative hidden min-h-[560px] lg:block">
          <Image
            src="https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1400&auto=format&fit=crop"
            alt="Fresh groceries at a market stall"
            fill
            priority
            sizes="50vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-leaf-900/85 via-leaf-900/25 to-transparent" />
          <div className="absolute right-8 bottom-8 left-8 text-white">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-widest uppercase backdrop-blur">
              <Leaf className="h-3.5 w-3.5" /> GreenBasket
            </span>
            <h2 className="font-display mt-4 text-4xl leading-tight font-semibold">
              Fresh groceries from local stores, at your door.
            </h2>
            <p className="mt-2 max-w-md text-sm text-white/85">
              Sign in to track orders, manage your cart and reorder your weekly
              essentials in a couple of clicks.
            </p>
          </div>
        </div>

        {/* Form side */}
        <div className="p-6 sm:p-10">
          <p className="text-xs font-bold tracking-[0.2em] text-leaf-600 uppercase">
            Welcome back
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold text-leaf-900">
            Login to GreenBasket
          </h1>
          <p className="mt-2 text-sm text-stone-500">
            New here?{" "}
            <Link
              href={callbackUrl ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/register"}
              className="font-semibold text-leaf-700 hover:underline"
            >
              Create an account
            </Link>
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 grid gap-4" noValidate>
            <Field label="Email address" error={errors.email?.message}>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" />
                <input
                  {...register("email")}
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={`${inputClass} pl-11`}
                />
              </div>
            </Field>

            <Field label="Password" error={errors.password?.message}>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" />
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Your password"
                  className={`${inputClass} pr-11 pl-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:text-leaf-700"
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
            </Field>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  toast.info(
                    "Forgot your password? Password reset is handled by GreenBasket support — please contact support from the email you registered with and we will help you regain access.",
                    { duration: 8000 },
                  )
                }
                className="text-sm font-semibold text-leaf-700 hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full py-3 text-base">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" /> Logging in…
                </>
              ) : (
                "Login"
              )}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs font-semibold tracking-wide text-stone-400 uppercase">
            <span className="h-px flex-1 bg-stone-200" />
            or continue with
            <span className="h-px flex-1 bg-stone-200" />
          </div>

          <button
            type="button"
            onClick={onGoogle}
            disabled={googleBusy}
            className="flex w-full items-center justify-center gap-3 rounded-full border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-700 transition hover:border-leaf-400 hover:bg-leaf-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {googleBusy ? <Loader2 className="h-5 w-5 animate-spin" /> : <GoogleIcon />}
            Continue with Google
          </button>

          <p className="mt-6 text-center text-sm text-stone-500">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-semibold text-leaf-700 hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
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
