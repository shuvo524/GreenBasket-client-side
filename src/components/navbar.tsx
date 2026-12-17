"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Heart, LayoutDashboard, LogOut, Menu, ShoppingBasket, Sprout, X } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/types";
import { useCart, useCurrentUser, useWishlist } from "@/hooks/use-shop";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isPending } = useCurrentUser();
  const { count } = useCart();
  const { ids } = useWishlist();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function handleLogout() {
    await signOut();
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  const linkClass = (href: string) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${
      pathname === href ? "bg-leaf-100 text-leaf-800" : "text-stone-600 hover:bg-leaf-50 hover:text-leaf-700"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-leaf-100 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-leaf-600 text-white shadow-sm shadow-leaf-600/30">
            <Sprout className="h-5.5 w-5.5" />
          </span>
          <span className="font-display text-xl font-bold text-leaf-900">
            Green<span className="text-leaf-600">Basket</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/" className={linkClass("/")}>Home</Link>
          <Link href="/shop" className={linkClass("/shop")}>Shop</Link>
          {user && (
            <Link href={dashboardPath(user.role)} className={linkClass(dashboardPath(user.role))}>
              Dashboard
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-1.5">
          {user?.role === "customer" && (
            <>
              <Link
                href="/dashboard/customer/wishlist"
                aria-label="Wishlist"
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-stone-600 transition hover:bg-leaf-50 hover:text-leaf-700"
              >
                <Heart className="h-5 w-5" />
                {ids.size > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
                    {ids.size}
                  </span>
                )}
              </Link>
              <Link
                href="/dashboard/customer/my-cart"
                aria-label="My cart"
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-stone-600 transition hover:bg-leaf-50 hover:text-leaf-700"
              >
                <ShoppingBasket className="h-5 w-5" />
                {count > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-leaf-600 px-1 text-[11px] font-bold text-white">
                    {count}
                  </span>
                )}
              </Link>
            </>
          )}

          {isPending ? (
            <div className="h-10 w-24 animate-pulse rounded-full bg-leaf-100" />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-leaf-100 bg-white py-1 pr-3 pl-1 shadow-sm transition hover:shadow"
              >
                {user.image ? (
                  <Image src={user.image} alt={user.name} width={32} height={32} className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-leaf-600 text-sm font-bold text-white">
                    {user.name?.charAt(0).toUpperCase() || "G"}
                  </span>
                )}
                <span className="hidden max-w-28 truncate text-sm font-semibold text-stone-700 sm:block">
                  {user.name}
                </span>
                <ChevronDown className="h-4 w-4 text-stone-400" />
              </button>
              {open && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-leaf-100 bg-white shadow-xl">
                  <div className="border-b border-stone-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-stone-800">{user.name}</p>
                    <p className="truncate text-xs text-stone-500">{user.email}</p>
                    <p className="mt-1 text-xs font-semibold tracking-wide text-leaf-600 uppercase">
                      {user.role === "manager" ? "Store Manager" : user.role}
                    </p>
                  </div>
                  <Link
                    href={dashboardPath(user.role)}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-stone-700 hover:bg-leaf-50"
                  >
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-leaf-700 transition hover:bg-leaf-50">
                Login
              </Link>
              <Link href="/register" className="rounded-full bg-leaf-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-leaf-700">
                Register
              </Link>
            </div>
          )}

          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="flex h-10 w-10 items-center justify-center rounded-full text-stone-600 hover:bg-leaf-50 md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="space-y-1 border-t border-leaf-100 bg-cream px-4 py-3 md:hidden">
          <Link href="/" onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2 font-medium text-stone-700 hover:bg-leaf-50">Home</Link>
          <Link href="/shop" onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2 font-medium text-stone-700 hover:bg-leaf-50">Shop</Link>
          {user ? (
            <Link href={dashboardPath(user.role)} onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2 font-medium text-stone-700 hover:bg-leaf-50">Dashboard</Link>
          ) : (
            <>
              <Link href="/login" onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2 font-medium text-stone-700 hover:bg-leaf-50">Login</Link>
              <Link href="/register" onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2 font-medium text-stone-700 hover:bg-leaf-50">Register</Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
