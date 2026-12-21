"use client";

import Link from "next/link";
import { Leaf, RotateCcw, Sparkles, Sprout, TriangleAlert } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main id="main-content" className="aurora-mesh relative flex w-full flex-1 flex-col items-center justify-center overflow-hidden px-3.5 py-10 text-center min-[420px]:px-4 sm:py-24">
      <div aria-hidden className="animate-blob pointer-events-none absolute -top-24 -left-24 h-80 w-80 bg-[#a3e635]/25 blur-3xl" />
      <div aria-hidden className="animate-blob pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 bg-[#e3b341]/25 blur-3xl [animation-delay:-6s]" />
      <div aria-hidden className="grain-overlay pointer-events-none absolute inset-0 opacity-40" />
      <Sprout aria-hidden className="animate-float-y pointer-events-none absolute top-16 left-[12%] h-7 w-7 text-[#a3e635]/70" />
      <Leaf aria-hidden className="animate-float-y pointer-events-none absolute right-[12%] bottom-20 h-8 w-8 text-[#e3b341]/70 [animation-delay:-2s]" />
      <Sparkles aria-hidden className="animate-float-y pointer-events-none absolute top-24 right-[20%] h-5 w-5 text-[#f6d365]/80 [animation-delay:-3.5s]" />
      <div className="glass-dark tilt-card relative flex w-full max-w-2xl flex-col items-center rounded-[2rem] px-5 py-10 transition duration-500 hover:-translate-y-1 hover:glow-lime sm:rounded-[2.5rem] sm:px-12 sm:py-12">
        <span className="animate-bounce-soft glow-lime flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#7f1d1d] via-[#9b2c2c] to-[#e3b341] text-[#faf6ee] ring-4 ring-[#e3b341]/40">
          <TriangleAlert className="h-9 w-9" />
        </span>
        <p className="mt-7 text-[11px] font-bold tracking-[0.32em] text-[#f6d365] uppercase">
          GreenBasket · A small hiccup
        </p>
        <h1 className="mt-3 font-display text-[2rem] leading-tight font-semibold tracking-tight break-words text-[#faf6ee] min-[420px]:text-4xl sm:text-5xl">
          Something went <em className="text-gradient-gold">wrong</em>
        </h1>
        <p className="mx-auto mt-4 max-w-md leading-relaxed break-words text-[#faf6ee]/75 [overflow-wrap:anywhere]">
          {error.message || "An unexpected error occurred. Please try again."}
        </p>
        <div className="mt-9 flex w-full flex-col flex-wrap justify-center gap-3 min-[520px]:w-auto min-[520px]:flex-row [&>*]:min-h-12 [&>*]:justify-center">
          <button type="button"
            onClick={reset}
            className="btn-shine relative glow-lime inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#c9a227] via-[#e3b341] to-[#a3e635] bg-[length:180%_auto] px-7 py-3.5 text-sm font-bold text-[#07271d] shadow-[0_16px_34px_-14px_rgba(201,162,39,0.65),inset_0_1px_0_rgba(255,255,255,0.5)] ring-1 ring-[#f6d365] transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-[1.03] hover:bg-right focus-visible:ring-4 focus-visible:ring-[#e3b341]/70 active:scale-95"
          >
            <RotateCcw className="h-4 w-4" /> Try again
          </button>
          <Link href="/" className="btn-shine glass-dark relative inline-flex items-center overflow-hidden rounded-full px-7 py-3.5 text-sm font-bold text-[#fdfaf2] transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-[1.03] hover:ring-1 hover:ring-[#a3e635]/70 hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#e3b341]/70 active:scale-95">
            Go to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
