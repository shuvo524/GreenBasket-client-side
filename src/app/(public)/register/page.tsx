"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Check, Eye, EyeOff, ImageIcon, Leaf, Loader2, Lock, Mail, ShoppingBasket, Store, User, X } from "lucide-react";
import { toast } from "sonner";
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
  const callbackUrl = searchParams.get("callbackUrl");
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
    toast.success("Account created successfully! Please login to continue.");
    router.push(
      callbackUrl
        ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
        : "/login",
    );
  }

  async function onGoogle() {
    setGoogleBusy(true);
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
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
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-16">
      <div className="grid overflow-hidden rounded-3xl border border-leaf-100 bg-white shadow-xl shadow-leaf-600/10 lg:grid-cols-2">
        {/* Form side */}
        <div className="p-6 sm:p-10">
          <p className="text-xs font-bold tracking-[0.2em] text-leaf-600 uppercase">
            Join GreenBasket
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold text-leaf-900">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-stone-500">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-leaf-700 hover:underline">
              Login
            </Link>
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 grid gap-4" noValidate>
            <Field label="Full name" error={errors.name?.message}>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" />
                <input {...register("name")} autoComplete="name" placeholder="Your full name" className={`${inputClass} pl-11`} />
              </div>
            </Field>

            <Field label="Email address" error={errors.email?.message}>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" />
                <input {...register("email")} type="email" autoComplete="email" placeholder="you@example.com" className={`${inputClass} pl-11`} />
              </div>
            </Field>

            <Field label="Photo URL (optional)" error={errors.image?.message}>
              <div className="relative">
                <ImageIcon className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" />
                <input {...register("image")} type="url" placeholder="https://example.com/your-photo.jpg" className={`${inputClass} pl-11`} />
              </div>
            </Field>

            <div>
              <Field label="Password" error={errors.password?.message}>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" />
                  <input
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Create a strong password"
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
              <ul className="mt-2 grid gap-1 rounded-2xl bg-leaf-50 px-4 py-3 text-xs font-medium">
                {checks.map((check) => (
                  <li
                    key={check.label}
                    className={`flex items-center gap-2 ${check.ok ? "text-leaf-700" : "text-stone-500"}`}
                  >
                    <span
                      className={`flex h-4.5 w-4.5 items-center justify-center rounded-full ${check.ok ? "bg-leaf-600 text-white" : "bg-stone-200 text-stone-500"}`}
                    >
                      {check.ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                    </span>
                    {check.label}
                  </li>
                ))}
              </ul>
            </div>

            <fieldset>
              <legend className="mb-1.5 text-sm font-medium text-stone-700">
                I am joining as
              </legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {roleOptions.map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition ${
                      role === option.value
                        ? "border-leaf-600 bg-leaf-50"
                        : "border-stone-200 bg-white hover:border-leaf-300"
                    }`}
                  >
                    <input
                      {...register("role")}
                      type="radio"
                      value={option.value}
                      className="sr-only"
                    />
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-leaf-100 text-leaf-700">
                      {option.icon}
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-leaf-900">{option.title}</span>
                      <span className="mt-0.5 block text-xs text-stone-500">{option.text}</span>
                    </span>
                    {role === option.value && (
                      <Check className="ml-auto h-5 w-5 shrink-0 text-leaf-600" />
                    )}
                  </label>
                ))}
              </div>
              {errors.role && (
                <span className="mt-1 block text-xs font-medium text-red-600">
                  {errors.role.message}
                </span>
              )}
            </fieldset>

            <Button
              type="submit"
              disabled={isSubmitting || !passwordValid}
              className="w-full py-3 text-base"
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
              <p className="-mt-2 text-center text-xs text-stone-500">
                Complete the password checklist above to enable registration.
              </p>
            )}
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
          <p className="mt-3 text-center text-xs text-stone-400">
            Google accounts join as Normal Users.
          </p>

          <p className="mt-6 text-center text-sm text-stone-500">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-leaf-700 hover:underline">
              Login here
            </Link>
          </p>
        </div>

        {/* Image side */}
        <div className="relative hidden min-h-[560px] lg:block">
          <Image
            src="https://images.unsplash.com/photo-1488459716781-31db52582fe9?q=80&w=1400&auto=format&fit=crop"
            alt="Colourful fresh vegetables at a market"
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
              Shop fresh, or sell fresh — your basket, your choice.
            </h2>
            <p className="mt-2 max-w-md text-sm text-white/85">
              Customers order from neighbourhood stores; store managers list
              products and manage deliveries from one simple dashboard.
            </p>
          </div>
        </div>
      </div>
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
