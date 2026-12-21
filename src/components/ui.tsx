"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { AlertTriangle, Loader2, PackageOpen, RotateCcw, Sparkles } from "lucide-react";
import { statusClasses } from "@/lib/format";

/** Last word of a heading gets the animated gold→lime gradient. */
function GradientTitle({ title }: { title: string }) {
  const words = title.trim().split(/\s+/);
  if (words.length < 2) return <span className="text-gradient-gold">{title}</span>;
  return (
    <>
      {words.slice(0, -1).join(" ")}{" "}
      <span className="text-gradient-gold">{words[words.length - 1]}</span>
    </>
  );
}

const shine =
  "before:pointer-events-none before:absolute before:inset-0 before:-translate-x-[130%] before:skew-x-[-18deg] before:bg-gradient-to-r before:from-transparent before:via-[#14503a]/45 before:to-transparent before:transition-transform before:duration-700 hover:before:translate-x-[130%]";

export function Button({
  children,
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
}) {
  const styles = {
    primary:
      "bg-gradient-to-r from-[#0e4231] via-[#14503a] to-[#2f7d5a] bg-[length:180%_100%] text-[#fdfaf2] shadow-[0_18px_38px_-14px_rgba(20,80,58,0.6),0_6px_18px_-8px_rgba(163,230,53,0.45),inset_0_1px_0_rgba(255,255,255,0.25)] ring-1 ring-[#a3e635]/50 hover:bg-[position:90%_0] hover:glow-lime",
    secondary:
      "bg-gradient-to-r from-[#c9a227] via-[#e3b341] to-[#a3e635] bg-[length:180%_100%] text-[#07271d] shadow-[0_18px_38px_-14px_rgba(201,162,39,0.6),0_6px_18px_-8px_rgba(163,230,53,0.45),inset_0_1px_0_rgba(255,255,255,0.45)] ring-1 ring-[#f6d365]/70 hover:bg-[position:90%_0] hover:glow-lime",
    outline:
      "glass-light border-[#c9a227]/60 text-[#f2f5dc] hover:border-[#a3e635] hover:glow-lime",
    danger:
      "bg-gradient-to-r from-[#7f1d1d] via-[#9b2c2c] to-[#c2410c] text-[#faf6ee] shadow-[0_16px_34px_-14px_rgba(155,44,44,0.8)] ring-1 ring-[#f6d365]/40 hover:shadow-[0_20px_42px_-14px_rgba(194,65,12,0.75)]",
    ghost: "text-[#f2f5dc] hover:bg-[#365314]/50 hover:text-[#f2c230]",
  }[variant];
  return (
    <button
      type={type}
      className={`relative inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-2.5 text-sm font-bold tracking-[0.04em] transition duration-300 outline-none focus-visible:ring-4 focus-visible:ring-[#e3b341]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#073023] ${shine} hover:-translate-y-0.5 hover:scale-[1.03] active:translate-y-0 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:scale-100 ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "outline" | "white";
  className?: string;
}) {
  const styles = {
    primary:
      "bg-gradient-to-r from-[#0e4231] via-[#14503a] to-[#2f7d5a] bg-[length:180%_100%] text-[#fdfaf2] shadow-[0_18px_38px_-14px_rgba(20,80,58,0.6),0_6px_18px_-8px_rgba(163,230,53,0.45),inset_0_1px_0_rgba(255,255,255,0.25)] ring-1 ring-[#a3e635]/50 hover:bg-[position:90%_0] hover:glow-lime",
    secondary:
      "bg-gradient-to-r from-[#c9a227] via-[#e3b341] to-[#a3e635] bg-[length:180%_100%] text-[#07271d] shadow-[0_18px_38px_-14px_rgba(201,162,39,0.6),0_6px_18px_-8px_rgba(163,230,53,0.45),inset_0_1px_0_rgba(255,255,255,0.45)] ring-1 ring-[#f6d365]/70 hover:bg-[position:90%_0] hover:glow-lime",
    outline: "glass-light border-[#c9a227]/60 text-[#f2f5dc] hover:border-[#a3e635] hover:glow-lime",
    white:
      "bg-gradient-to-r from-leaf-50 via-[#14503a] to-[#65a30d] text-[#f2f5dc] shadow-[0_16px_34px_-16px_rgba(7,42,32,0.6)] ring-1 ring-[#c9a227]/50 hover:glow-lime",
  }[variant];
  return (
    <Link
      href={href}
      className={`relative inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-2.5 text-sm font-bold tracking-[0.04em] transition duration-300 outline-none focus-visible:ring-4 focus-visible:ring-[#e3b341]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#073023] ${shine} hover:-translate-y-0.5 hover:scale-[1.03] active:translate-y-0 active:scale-95 ${styles} ${className}`}
    >
      {children}
    </Link>
  );
}

export const inputClass =
  "min-h-12 w-full rounded-2xl border border-[#c9a227]/40 bg-[#0d4a34]/75 px-4 py-3.5 text-base sm:text-sm text-[#f2f5dc] shadow-[inset_0_1px_3px_rgba(11,61,46,0.06)] outline-none transition duration-300 placeholder:text-[#b9d99a] hover:border-[#a3e635] hover:bg-leaf-50 focus:border-[#c9a227] focus:bg-leaf-50 focus:ring-4 focus:ring-[#a3e635]/30 focus:glow-lime disabled:bg-leaf-100/70";

export function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="group block">
      <span className="mb-2 flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-[#f2f5dc] uppercase">
        <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-gradient-to-br from-[#e3b341] to-[#a3e635] transition duration-300 group-focus-within:scale-150 group-focus-within:rotate-[135deg]" />
        {label}
      </span>
      {children}
      {error && <span role="alert" className="mt-1.5 block text-xs font-semibold text-[#fca5a5]">{error}</span>}
    </label>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`card-luxe rounded-[1.75rem] p-5 shadow-card transition duration-500 hover:-translate-y-0.5 hover:shadow-luxe ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({ children, tone }: { children: React.ReactNode; tone?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.08em] uppercase shadow-sm ring-1 ring-inset ring-[#c9a227]/40 transition duration-300 hover:scale-105 before:h-1.5 before:w-1.5 before:animate-pulse before:rounded-full before:bg-current before:shadow-[0_0_8px_currentColor] ${statusClasses(tone || String(children))}`}
    >
      {children}
    </span>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`skeleton-shimmer rounded-2xl ${className}`}
    />
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="card-luxe tilt-card rounded-[1.75rem] p-3 shadow-card hover:-translate-y-1.5 hover:glow-lime"
          style={{ transitionDelay: `${i * 40}ms` }}
        >
          <Skeleton className="aspect-[4/3] w-full rounded-[1.35rem]" />
          <Skeleton className="mt-4 h-3 w-1/3" />
          <Skeleton className="mt-2 h-10 w-4/5" />
          <Skeleton className="mt-2 h-3 w-2/3" />
          <Skeleton className="mt-2 h-3 w-1/2" />
          <Skeleton className="mt-4 h-7 w-1/2" />
          <Skeleton className="mt-3 h-11 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

function StateShell({
  children,
  tone = "gold",
}: {
  children: React.ReactNode;
  tone?: "gold" | "red";
}) {
  return (
    <div
      className={`card-luxe relative flex flex-col items-center overflow-hidden rounded-[2rem] px-6 py-16 text-center shadow-luxe ${
        tone === "red" ? "bg-[linear-gradient(#450a0a,#0d4a34)_padding-box,linear-gradient(135deg,#fca5a5,#c9a227,#7f1d1d)_border-box]" : ""
      }`}
    >
      <div aria-hidden className="animate-blob pointer-events-none absolute -top-16 -right-16 h-48 w-48 bg-[#a3e635]/25 blur-3xl" />
      <div aria-hidden className="animate-blob pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 bg-[#e3b341]/30 blur-3xl [animation-delay:-6s]" />
      <div aria-hidden className="grain-overlay pointer-events-none absolute inset-0 opacity-30" />
      <Sparkles aria-hidden className="animate-float-y pointer-events-none absolute top-6 left-8 h-5 w-5 text-[#c9a227]/70" />
      <Sparkles aria-hidden className="animate-float-y pointer-events-none absolute right-8 bottom-8 h-4 w-4 text-[#65a30d]/70 [animation-delay:-2.5s]" />
      <div className="relative flex flex-col items-center">{children}</div>
    </div>
  );
}

export function EmptyState({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: React.ReactNode;
}) {
  return (
    <StateShell>
      <span className="animate-float-y glow-lime mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#0b3d2e] via-[#256b4c] to-[#a3e635] text-[#faf6ee] ring-4 ring-[#d9f99d]/70">
        <PackageOpen className="h-7 w-7" />
      </span>
      <h2 className="font-display text-2xl font-semibold text-[#f2f5dc]">
        <GradientTitle title={title} />
      </h2>
      <span className="mt-3 h-0.5 w-14 rounded-full bg-gradient-to-r from-transparent via-[#c9a227] to-[#a3e635]" />
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#b9d99a]">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </StateShell>
  );
}

/** Distinct from EmptyState: something failed and can be retried. */
export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  action,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  action?: React.ReactNode;
}) {
  return (
    <div role="alert">
      <StateShell tone="red">
        <span className="animate-bounce-soft mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#7f1d1d] via-[#9b2c2c] to-[#e3b341] text-[#faf6ee] shadow-[0_20px_42px_-16px_rgba(155,44,44,0.8)] ring-4 ring-[#1e7a52]">
          <AlertTriangle className="h-7 w-7" />
        </span>
        <h2 className="font-display text-2xl font-semibold text-[#fca5a5]">{title}</h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[#b9d99a]">{message}</p>
        {(onRetry || action) && (
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {onRetry && (
              <Button onClick={onRetry}>
                <RotateCcw className="h-4 w-4" /> Try Again
              </Button>
            )}
            {action}
          </div>
        )}
      </StateShell>
    </div>
  );
}

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="relative flex flex-col items-center justify-center gap-5 overflow-hidden py-20 text-[#f2f5dc]" role="status">
      <div aria-hidden className="animate-blob pointer-events-none absolute h-40 w-40 bg-[#a3e635]/25 blur-3xl" />
      <span className="glass-light glow-lime relative flex h-20 w-20 items-center justify-center rounded-full">
        <span aria-hidden className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-[#c9a227] border-r-[#a3e635] [animation-duration:1.4s]" />
        <Loader2 className="h-9 w-9 animate-spin text-[#f2f5dc]" />
      </span>
      <p className="font-display relative text-base tracking-wide italic">{label}</p>
      <div aria-hidden className="relative h-1.5 w-52 overflow-hidden rounded-full bg-leaf-100">
        <div className="animate-shimmer h-full w-full bg-[linear-gradient(90deg,#0b3d2e,#c9a227,#a3e635,#f6d365,#0b3d2e)] bg-[length:220%_100%]" />
      </div>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto mb-12 max-w-2xl px-1 text-center text-balance">
      {eyebrow && (
        <p className="glass-light mb-4 inline-flex items-center gap-3 rounded-full px-5 py-2 text-[11px] font-bold tracking-[0.32em] text-[#f2c230] uppercase">
          <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-gradient-to-br from-[#e3b341] to-[#a3e635]" />
          {eyebrow}
          <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-gradient-to-br from-[#a3e635] to-[#e3b341]" />
        </p>
      )}
      <h2 className="font-display text-3xl font-medium tracking-tight break-words text-[#f2f5dc] sm:text-5xl sm:leading-[1.08]">
        <GradientTitle title={title} />
      </h2>
      <span className="mx-auto mt-5 block h-0.5 w-24 rounded-full bg-gradient-to-r from-transparent via-[#c9a227] to-[#a3e635]" />
      {subtitle && <p className="mt-4 leading-relaxed text-[#b9d99a]">{subtitle}</p>}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mesh-ivory relative mb-8 flex flex-wrap items-end justify-between gap-4 overflow-hidden rounded-[1.75rem] px-5 py-6 shadow-card ring-1 ring-[#c9a227]/40 sm:px-7">
      <div aria-hidden className="animate-blob pointer-events-none absolute -top-20 right-10 h-36 w-36 bg-[#a3e635]/20 blur-3xl" />
      <div className="relative min-w-0">
        <span aria-hidden className="mb-3 block h-1 w-16 rounded-full bg-gradient-to-r from-[#c9a227] via-[#e3b341] to-[#a3e635]" />
        <h1 className="font-display text-3xl font-medium tracking-tight break-words text-[#f2f5dc] sm:text-4xl">
          <GradientTitle title={title} />
        </h1>
        {subtitle && <p className="mt-2 text-sm text-[#b9d99a]">{subtitle}</p>}
      </div>
      {action && <div className="relative shrink-0">{action}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon,
  hint,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  hint?: string;
}) {
  return (
    <Card className="group tilt-card relative flex items-start justify-between gap-3 overflow-hidden before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-gradient-to-r before:from-[#0b3d2e] before:via-[#c9a227] before:to-[#a3e635] hover:-translate-y-1.5 hover:glow-lime">
      <div aria-hidden className="animate-blob pointer-events-none absolute -right-10 -bottom-14 h-32 w-32 bg-[#a3e635]/20 blur-2xl transition duration-500 group-hover:bg-[#e3b341]/30" />
      <div className="relative min-w-0">
        <p className="text-[11px] leading-snug font-bold tracking-[0.1em] text-balance break-words text-[#f2c230] uppercase">{label}</p>
        <p className="font-display mt-2 text-[2rem] leading-none font-semibold break-words text-[#f2f5dc] transition duration-300 group-hover:scale-[1.03] group-hover:text-[#a3e635]">
          {value}
        </p>
        {hint && <p className="mt-2 text-xs text-[#b9d99a]">{hint}</p>}
      </div>
      {icon && (
        <span className="animate-float-y glow-lime relative hidden h-12 w-12 shrink-0 min-[420px]:flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#14503a] via-[#1a6b4a] to-[#a3e635] text-[#faf6ee] ring-1 ring-[#e3b341]/60 transition duration-500 group-hover:scale-110 group-hover:rotate-6">
          {icon}
        </span>
      )}
    </Card>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto overscroll-contain bg-[#0a3527]/60 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div aria-hidden className="animate-blob pointer-events-none absolute top-1/4 left-1/4 h-56 w-56 bg-[#a3e635]/20 blur-3xl" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="card-luxe animate-modal-in relative max-h-[90dvh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-[2rem] p-6 shadow-luxe sm:p-8"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold text-[#f2f5dc]">
            <GradientTitle title={title} />
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="btn-shine glass-light relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-sm font-semibold text-[#b9d99a] shadow-card transition duration-300 outline-none hover:-translate-y-0.5 hover:rotate-90 hover:scale-110 hover:border-[#a3e635] hover:text-[#d9f99d] hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#e3b341]/60 active:scale-90"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
