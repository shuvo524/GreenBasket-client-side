import Link from "next/link";
import { ArrowRight, Leaf, Sparkles, Sprout } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main-content" className="aurora-mesh relative flex w-full flex-1 flex-col items-center justify-center overflow-hidden px-3.5 py-10 text-center min-[420px]:px-4 sm:py-24">
      <div aria-hidden className="animate-blob pointer-events-none absolute -top-24 -left-24 h-80 w-80 bg-[#a3e635]/25 blur-3xl" />
      <div aria-hidden className="animate-blob pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 bg-[#e3b341]/25 blur-3xl [animation-delay:-6s]" />
      <div aria-hidden className="grain-overlay pointer-events-none absolute inset-0 opacity-40" />
      <Sprout aria-hidden className="animate-float-y pointer-events-none absolute top-16 left-[12%] h-7 w-7 text-[#a3e635]/70" />
      <Leaf aria-hidden className="animate-float-y pointer-events-none absolute right-[12%] bottom-20 h-8 w-8 text-[#e3b341]/70 [animation-delay:-2s]" />
      <Sparkles aria-hidden className="animate-float-y pointer-events-none absolute top-24 right-[20%] h-5 w-5 text-[#f6d365]/80 [animation-delay:-3.5s]" />
      <div className="glass-dark tilt-card relative flex w-full max-w-3xl flex-col items-center rounded-[2rem] px-5 py-10 transition duration-500 hover:-translate-y-1 hover:glow-lime sm:rounded-[2.5rem] sm:px-12 sm:py-12">
        <span className="flex items-center gap-2 text-[11px] font-bold tracking-[0.32em] text-[#f6d365] uppercase">
          <span aria-hidden className="h-px w-10 bg-gradient-to-r from-transparent to-[#e3b341]" />
          GreenBasket · Lost &amp; found
          <span aria-hidden className="h-px w-10 bg-gradient-to-l from-transparent to-[#a3e635]" />
        </span>
        <div className="animate-float-y glow-lime relative mt-8 flex h-44 w-40 sm:mt-10 sm:h-60 sm:w-52 items-end justify-center overflow-hidden rounded-[2rem] rounded-tr-[4.5rem] rounded-bl-[4.5rem] bg-gradient-to-b from-[#2f7d5a] via-[#14503a] to-[#0e4231] ring-1 ring-[#a3e635]/60 sm:h-60 sm:w-52">
          <div aria-hidden className="animate-blob absolute top-8 left-1/2 h-24 w-24 -translate-x-1/2 bg-[#a3e635]/30 blur-2xl" />
          <svg viewBox="0 0 160 120" className="relative mb-7 w-32 text-[#f6d365] sm:w-36" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M38 52c6-20 22-32 42-32s36 12 42 32" />
            <path d="M22 52h116l-10 52a10 10 0 0 1-10 8H42a10 10 0 0 1-10-8L22 52Z" />
            <path d="M52 66v34M80 66v38M108 66v34" />
            <path d="M80 20c0-8 6-13 14-14-1 9-6 14-14 14Z" fill="currentColor" stroke="none" />
          </svg>
          <Sprout className="absolute top-6 right-7 h-5 w-5 text-[#a3e635]" aria-hidden />
        </div>
        <p aria-hidden className="text-gradient-gold mt-6 font-display text-[4.5rem] leading-none font-semibold tracking-tight sm:mt-8 sm:text-[8rem]">
          404
        </p>
        <h1 className="mt-3 font-display text-[2rem] leading-tight font-semibold tracking-tight break-words text-[#faf6ee] min-[420px]:text-4xl sm:text-5xl">
          This basket is <em className="text-gradient-gold">empty</em>
        </h1>
        <p className="mx-auto mt-4 max-w-md leading-relaxed text-[#faf6ee]/75">
          The page you are looking for does not exist or may have been moved.
          Let us get you back to fresh groceries.
        </p>
        <div className="mt-9 flex w-full flex-col flex-wrap justify-center gap-3 min-[520px]:w-auto min-[520px]:flex-row [&>*]:min-h-12 [&>*]:justify-center">
          <Link href="/" className="btn-shine group relative glow-lime inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#c9a227] via-[#e3b341] to-[#a3e635] bg-[length:180%_auto] px-7 py-3.5 text-sm font-bold text-[#07271d] shadow-[0_16px_34px_-14px_rgba(201,162,39,0.65),inset_0_1px_0_rgba(255,255,255,0.5)] ring-1 ring-[#f6d365] transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-[1.03] hover:bg-right focus-visible:ring-4 focus-visible:ring-[#e3b341]/70 active:scale-95">
            Go to Home
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <Link href="/shop" className="btn-shine glass-dark relative inline-flex items-center overflow-hidden rounded-full px-7 py-3.5 text-sm font-bold text-[#fdfaf2] transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-[1.03] hover:ring-1 hover:ring-[#a3e635]/70 hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#e3b341]/70 active:scale-95">
            Browse Shop
          </Link>
        </div>
      </div>
    </main>
  );
}
