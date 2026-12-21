"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown, Heart, Home, LayoutDashboard, Loader2, LogOut, Menu,
  Search, ShoppingBasket, Store, X,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/types";
import { useCart, useCurrentUser, useWishlist } from "@/hooks/use-shop";
import SafeImage from "./safe-image";
import Logo from "./logo";

/** Badge that pops with a spring whenever its count changes. */
function AnimatedBadge({ count, className, showZero = false }: { count: number; className: string; showZero?: boolean }) {
  return (
    <AnimatePresence>
      {(count > 0 || showZero) && (
        <motion.span
          key={count}
          initial={{ scale: 0.3, rotate: -18 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0.3 }}
          transition={{ type: "spring", stiffness: 520, damping: 17 }}
          className={`animate-badge-pulse absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-extrabold shadow-lg ${className}`}
        >
          {count}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const qc = useQueryClient();
  const { user, isPending } = useCurrentUser();
  const { count } = useCart();
  const { ids } = useWishlist();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMenuOpen(false);
    setOpen(false);
  }

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut();
      qc.clear();
      setOpen(false);
      setMenuOpen(false);
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  }

  const linkClass = (href: string) =>
    `group/nav relative inline-flex min-h-11 items-center rounded-full px-3 py-2 text-[13px] lg:px-4 font-semibold tracking-wide transition duration-300 ${
      pathname === href
        ? "bg-gradient-to-r from-gold-light to-gold font-bold text-[#07271d] shadow-gold"
        : "text-cream/80 hover:-translate-y-0.5 hover:bg-[#0d4a34]/10 hover:text-gold-light"
    }`;

  /** Desktop nav link with a spring underline that slides between active routes. */
  const navLink = (href: string, label: string) => (
    <Link key={href} href={href} className={linkClass(href)} aria-current={pathname === href ? "page" : undefined}>
      {label}
      {pathname === href ? (
        <motion.span
          layoutId="nav-active-underline"
          transition={{ type: "spring", stiffness: 420, damping: 32 }}
          className="absolute inset-x-4 -bottom-1 h-0.5 rounded-full bg-gradient-to-r from-lime-pop via-gold-light to-gold"
          aria-hidden
        />
      ) : (
        <span
          className="absolute inset-x-4 -bottom-1 h-0.5 origin-center scale-x-0 rounded-full bg-gradient-to-r from-lime-pop to-gold-light transition-transform duration-300 group-hover/nav:scale-x-100"
          aria-hidden
        />
      )}
    </Link>
  );

  const searchForm = (className: string, label: string) => (
    <form onSubmit={submitSearch} className={className} role="search" aria-label={label}>
      <label className="relative block w-full">
        <Search className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-gold-light" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search rice, eggs, mangoes, a store…"
          aria-label={label}
          className="min-h-12 w-full rounded-full border border-gold/30 bg-leaf-950/30 py-2.5 pr-24 pl-11 text-base text-cream sm:text-sm shadow-[inset_0_1px_3px_rgb(0_0_0/0.3)] backdrop-blur outline-none transition duration-300 placeholder:text-cream/50 focus:border-gold/80 focus:bg-leaf-950/45 focus:ring-4 focus:ring-gold/30"
        />
        <button
          type="submit"
          className="btn-shine absolute top-1/2 right-1 flex h-11 -translate-y-1/2 items-center overflow-hidden rounded-full bg-gradient-to-r from-gold-light via-gold to-lime-pop bg-[length:180%_auto] px-4 py-1.5 text-sm font-bold text-[#07271d] shadow-[0_12px_26px_-10px_rgba(224,170,18,0.7),inset_0_1px_0_rgba(255,255,255,0.5)] ring-1 ring-[#f7d154]/70 transition duration-300 outline-none hover:scale-[1.04] hover:bg-right hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#f2c230]/70 active:scale-95"
        >
          Search
        </button>
      </label>
    </form>
  );

  const iconButtonClass =
    "btn-shine relative flex h-11 w-11 items-center justify-center overflow-visible rounded-full border border-gold/35 bg-gradient-to-br from-[#0d4a34]/15 via-lime-pop/10 to-gold/15 text-cream shadow-card backdrop-blur transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-105 hover:border-gold hover:text-gold-light hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#f2c230]/60 active:scale-95";

  return (
    <header
      className={`sticky z-40 px-3 transition-[transform,background-color,border-color,box-shadow,width] duration-500 sm:px-6 ${
        scrolled ? "top-2 pt-2 sm:top-2.5 sm:pt-2.5" : "top-3 pt-3 sm:top-4 sm:pt-4"
      }`}
    >
      {/* Floating dark-glass pill — detached from the top edge, no notice bar. */}
      <motion.div
        initial={{ y: -18 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={`relative mx-auto overflow-visible rounded-[1.9rem] border backdrop-blur-xl transition-[transform,background-color,border-color,box-shadow,width] duration-500 lg:rounded-full ${
          scrolled ? "max-w-6xl" : "max-w-7xl"
        } ${
          scrolled
            ? "border-gold/60 bg-gradient-to-r from-leaf-800/92 via-leaf-700/90 to-leaf-800/92 shadow-[0_28px_60px_-20px_rgb(5_36_25/0.65),0_10px_30px_-14px_rgb(224_170_18/0.45)]"
            : "border-gold/45 bg-gradient-to-r from-leaf-700/88 via-leaf-600/82 to-leaf-700/88 shadow-luxe"
        }`}
      >
        {/* Animated gold hairline along the top of the pill */}
        <span
          className="animate-gradient-pan pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-gold-light to-lime-pop bg-[length:200%_auto]"
          aria-hidden
        />
        <div
          className={`flex items-center justify-between gap-2 px-2.5 transition-[transform,background-color,border-color,box-shadow,width] duration-500 sm:px-4 ${
            scrolled ? "py-1.5" : "py-2.5"
          }`}
        >
          <Link
            href="/"
            className={`shrink-0 origin-left rounded-full transition duration-500 hover:scale-[1.03] ${
              scrolled ? "scale-[0.92]" : "scale-100"
            }`}
          >
            <Logo variant="light" showTagline markClassName="h-8 w-8 min-[420px]:h-11 min-[420px]:w-11" />
          </Link>

          {searchForm("mx-2 hidden min-w-0 flex-1 transition-[max-width] duration-500 lg:focus-within:max-w-2xl lg:block lg:max-w-xl", "Site search")}

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {navLink("/", "Home")}
            {navLink("/shop", "Shop")}
            {user && navLink(dashboardPath(user.role), "Dashboard")}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            {user?.role === "customer" && (
              <Link
                href="/dashboard/customer/wishlist"
                aria-label="Wishlist"
                className={`${iconButtonClass} hidden hover:text-red-300 min-[420px]:flex`}
              >
                <Heart className="h-5 w-5" />
                <AnimatedBadge count={ids.size} className="bg-red-500 text-white shadow-red-500/40" />
              </Link>
            )}

            {/* Cart icon is always visible: guests see a 0 count and are sent
                to login (returning to the cart afterwards); customers get the
                live dynamic count; admin/manager go to their dashboard. */}
            <Link
              href={
                user?.role === "customer"
                  ? "/dashboard/customer/my-cart"
                  : user
                    ? dashboardPath(user.role)
                    : "/login?callbackUrl=%2Fdashboard%2Fcustomer%2Fmy-cart"
              }
              aria-label={
                user?.role === "customer"
                  ? `My cart, ${count} item${count === 1 ? "" : "s"}`
                  : user
                    ? "Cart is available on customer accounts"
                    : "My cart, 0 items — log in to view your cart"
              }
              className={`${iconButtonClass} hover:text-lime-pop`}
            >
              <ShoppingBasket className="h-5 w-5" />
              {user?.role === "customer" ? (
                <>
                  {count > 0 && (
                    <span
                      className="absolute -top-1.5 -right-1.5 h-5 min-w-5 animate-ping rounded-full bg-lime-pop/50"
                      aria-hidden
                    />
                  )}
                  <AnimatedBadge
                    count={count}
                    showZero
                    className="bg-gradient-to-r from-lime-pop to-gold-light text-[#07271d] shadow-lime-pop/40"
                  />
                </>
              ) : (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gradient-to-r from-lime-pop to-gold-light px-1 text-[11px] font-extrabold text-[#07271d] shadow-lg shadow-lime-pop/40">
                  0
                </span>
              )}
            </Link>

            {isPending ? (
              <div className="h-11 w-11 animate-pulse sm:w-24 rounded-full bg-[#0d4a34]/15" />
            ) : user ? (
              <div className="relative" ref={menuRef}>
                <button type="button"
                  onClick={() => setOpen((v) => !v)}
                  aria-expanded={open}
                  className="flex min-h-11 items-center gap-1 rounded-full border border-gold/35 bg-leaf-950/25 py-1 pr-1.5 pl-1 sm:pr-3 backdrop-blur transition duration-300 hover:border-gold hover:bg-leaf-950/40 active:scale-95"
                >
                  {user.image ? (
                    <SafeImage src={user.image} alt={user.name} width={36} height={36} className="h-9 w-9 rounded-full object-cover ring-2 ring-gold/60" />
                  ) : (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-lime-pop to-leaf-600 text-sm font-bold text-[#f2f5dc] ring-2 ring-gold/60">
                      {user.name?.charAt(0).toUpperCase() || "G"}
                    </span>
                  )}
                  <span className="hidden max-w-44 truncate text-sm font-semibold text-cream lg:block xl:max-w-56" title={user.name}>
                    {user.name}
                  </span>
                  <ChevronDown className={`h-4 w-4 text-cream/60 transition duration-300 ${open ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {open && (
                    <motion.div
                      initial={{ y: 10, scale: 0.97 }}
                      animate={{ y: 0, scale: 1 }}
                      exit={{ y: 6, scale: 0.98 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="absolute right-0 mt-3 w-60 origin-top-right overflow-hidden rounded-3xl border border-gold/50 bg-gradient-to-b from-leaf-800/97 to-leaf-900/97 shadow-luxe backdrop-blur-xl"
                    >
                      <div className="mesh-emerald relative px-4 py-3.5">
                        <span
                          className="animate-gradient-pan absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-lime-pop via-gold-light to-gold bg-[length:200%_auto]"
                          aria-hidden
                        />
                        <p className="font-display truncate text-base font-semibold text-cream">{user.name}</p>
                        <p className="truncate text-xs text-cream/70">{user.email}</p>
                        <p className="mt-2 inline-block rounded-full bg-gradient-to-r from-gold-light to-gold px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#07271d] uppercase">
                          {user.role === "manager" ? "Store Manager" : user.role}
                        </p>
                      </div>
                      <Link
                        href={dashboardPath(user.role)}
                        onClick={() => setOpen(false)}
                        className="flex min-h-11 items-center gap-2.5 px-4 py-3 text-sm font-medium text-cream/85 transition hover:bg-[#0d4a34]/10 hover:text-gold-light"
                      >
                        <LayoutDashboard className="h-4 w-4 text-gold-light" /> Dashboard
                      </Link>
                      <button type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="flex min-h-11 w-full items-center gap-2.5 px-4 py-3 text-left text-sm font-medium text-red-300 transition hover:bg-red-500/15 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {loggingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
                        {loggingOut ? "Logging out…" : "Logout"}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link href="/login" className="btn-shine relative inline-flex min-h-11 items-center overflow-hidden rounded-full px-4 py-2.5 text-sm font-semibold text-cream/85 transition duration-300 outline-none hover:-translate-y-0.5 hover:bg-[#0d4a34]/10 hover:text-gold-light focus-visible:ring-4 focus-visible:ring-[#f2c230]/60 active:scale-95">
                  Login
                </Link>
                <Link href="/register" className="btn-shine relative glow-lime inline-flex min-h-11 items-center overflow-hidden rounded-full bg-gradient-to-r from-gold-light via-gold to-gold-light bg-[length:200%_auto] px-5 py-2.5 text-sm font-bold text-[#07271d] shadow-[0_16px_34px_-14px_rgba(224,170,18,0.65),inset_0_1px_0_rgba(255,255,255,0.5)] ring-1 ring-[#f7d154]/70 transition duration-500 outline-none hover:-translate-y-0.5 hover:scale-[1.03] hover:bg-right focus-visible:ring-4 focus-visible:ring-[#f2c230]/70 active:scale-95">
                  Register
                </Link>
              </div>
            )}

            <button type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              className={`${iconButtonClass} md:hidden`}
            >
              <motion.span
                key={menuOpen ? "close" : "open"}
                initial={{ rotate: -90, scale: 0.6 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className="flex"
              >
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </motion.span>
            </button>
          </div>
        </div>

        <div className="px-3 pb-3 lg:hidden">{searchForm("w-full", "Site search (mobile)")}</div>

        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              initial={{ height: 0, y: -8 }}
              animate={{ height: "auto", y: 0 }}
              exit={{ height: 0, y: -8 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="space-y-1 overflow-hidden border-t border-gold/25 px-3 py-3 md:hidden"
              aria-label="Mobile"
            >
              {[
                { href: "/", label: "Home", icon: Home },
                { href: "/shop", label: "Shop groceries", icon: Store },
              ].map((item, i) => (
                <motion.div
                  key={item.href}
                  initial={{ x: -14 }}
                  animate={{ x: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.06 }}
                >
                  <Link
                    href={item.href}
                    className={`flex min-h-12 items-center gap-3 rounded-2xl px-4 py-3 font-semibold transition active:scale-[0.98] ${
                      pathname === item.href
                        ? "bg-gradient-to-r from-gold-light to-gold font-bold text-[#07271d]"
                        : "text-cream/85 hover:bg-[#0d4a34]/10 hover:text-gold-light"
                    }`}
                  >
                    <item.icon className="h-5 w-5" /> {item.label}
                  </Link>
                </motion.div>
              ))}
              {user ? (
                <>
                  {user.role === "customer" && (<motion.div initial={{ x: -14 }} animate={{ x: 0 }} transition={{ duration: 0.25, delay: 0.09 }}><Link href="/dashboard/customer/wishlist" className="flex min-h-12 items-center gap-3 rounded-2xl px-4 py-3 font-semibold text-cream/85 transition hover:bg-[#0d4a34]/10 hover:text-gold-light active:scale-[0.98]"><Heart className="h-5 w-5 text-gold-light" /> Wishlist{ids.size ? ` (${ids.size})` : ""}</Link></motion.div>)}
                  <motion.div initial={{ x: -14 }} animate={{ x: 0 }} transition={{ duration: 0.25, delay: 0.12 }}>
                  <Link href={dashboardPath(user.role)} className="flex min-h-12 items-center gap-3 rounded-2xl px-4 py-3 font-semibold text-cream/85 transition hover:bg-[#0d4a34]/10 hover:text-gold-light active:scale-[0.98]">
                    <LayoutDashboard className="h-5 w-5 text-gold-light" /> Dashboard
                  </Link>
                  </motion.div>
                  <motion.div initial={{ x: -14 }} animate={{ x: 0 }} transition={{ duration: 0.25, delay: 0.18 }}>
                  <button type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex min-h-12 w-full items-center gap-3 rounded-2xl px-4 py-3 text-left font-semibold text-red-300 transition hover:bg-red-500/15 disabled:opacity-60"
                  >
                    {loggingOut ? <Loader2 className="h-5 w-5 animate-spin" /> : <LogOut className="h-5 w-5" />}
                    {loggingOut ? "Logging out…" : "Logout"}
                  </button>
                  </motion.div>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link href="/login" className="btn-shine relative flex min-h-12 items-center justify-center overflow-hidden rounded-full border border-gold/40 bg-gradient-to-r from-leaf-950/30 to-gold/15 px-4 py-3 text-center font-semibold text-cream shadow-card transition duration-300 outline-none hover:-translate-y-0.5 hover:border-gold hover:text-gold-light hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#f2c230]/60 active:scale-95">
                    Login
                  </Link>
                  <Link href="/register" className="btn-shine relative flex min-h-12 items-center justify-center overflow-hidden rounded-full bg-gradient-to-r from-gold-light via-gold to-lime-pop bg-[length:180%_auto] px-4 py-3 text-center font-bold text-[#07271d] shadow-[0_16px_34px_-14px_rgba(224,170,18,0.65),inset_0_1px_0_rgba(255,255,255,0.5)] ring-1 ring-[#f7d154]/70 transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-[1.02] hover:bg-right hover:glow-lime focus-visible:ring-4 focus-visible:ring-[#f2c230]/70 active:scale-95">
                    Register
                  </Link>
                </div>
              )}
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.div>
    </header>
  );
}
