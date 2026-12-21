"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { AlertTriangle, Home, Loader2, LogOut, Sprout } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { dashboardPath, type Role } from "@/lib/types";
import { useCurrentUser } from "@/hooks/use-shop";
import { LoadingBlock } from "./ui";
import AiAssistant from "./ai-lazy";
import SafeImage from "./safe-image";

export interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

export default function DashboardShell({
  role,
  title,
  nav,
  children,
  showAi = false,
}: {
  role: Role;
  title: string;
  nav: NavItem[];
  children: React.ReactNode;
  showAi?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const qc = useQueryClient();
  const [loggingOut, setLoggingOut] = useState(false);
  const { user, isPending } = useCurrentUser();

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
    } else if (user.role !== role) {
      router.replace(dashboardPath(user.role));
    }
  }, [isPending, user, role, pathname, router]);

  if (isPending || !user || user.role !== role) {
    return (
      <div className="aurora-ivory relative isolate mx-auto my-6 w-[calc(100%-2rem)] max-w-7xl overflow-hidden rounded-[2rem] px-4 py-10 shadow-luxe ring-1 ring-[#c9a227]/45 sm:px-6"><div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-br from-[#cfe3b8]/80 via-[#14503a]/70 to-[#1a6b4a]/80" /><div aria-hidden className="animate-blob pointer-events-none absolute -top-16 right-10 h-48 w-48 bg-[#a3e635]/25 blur-3xl" /><div className="glass-light relative rounded-[1.75rem]">
        <LoadingBlock label="Checking your session…" /></div>
      </div>
    );
  }

  const deactivated = user.status && user.status !== "active";

  return (
    <div className={`mesh-ivory relative isolate mx-auto my-3 w-[calc(100%-1rem)] max-w-[1440px] flex-1 overflow-x-clip rounded-[2.5rem] border border-[#c9a227]/35 px-3 pt-4 shadow-luxe sm:my-5 sm:w-[calc(100%-2rem)] sm:px-6 sm:pt-6 lg:px-8 lg:pt-8 ${showAi ? "pb-24 sm:pb-24 lg:pb-24" : "pb-4 sm:pb-6 lg:pb-8"}`}>
      <div aria-hidden className="absolute inset-0 -z-10 rounded-[2.5rem] bg-gradient-to-br from-[#cfe3b8]/75 via-[#14503a]/65 to-[#1a6b4a]/75" />
      <div aria-hidden className="animate-blob pointer-events-none absolute top-24 -left-24 h-72 w-72 bg-[#a3e635]/20 blur-3xl" />
      <div aria-hidden className="animate-blob pointer-events-none absolute -right-24 bottom-24 h-72 w-72 bg-[#e3b341]/25 blur-3xl [animation-delay:-7s]" />
      <div className="grid items-start gap-5 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-7">
        <motion.aside
          initial={{ x: -28 }}
          animate={{ x: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 30 }}
          className="mesh-emerald glass-dark relative h-fit overflow-hidden rounded-[2rem] text-[#f5f1d6] shadow-luxe ring-1 ring-[#e3b341]/50 lg:sticky lg:top-28"
        >
          <div aria-hidden className="aurora-mesh pointer-events-none absolute inset-0 opacity-30" />
          <div aria-hidden className="grain-overlay pointer-events-none absolute inset-0 opacity-40" />
          <div aria-hidden className="animate-blob pointer-events-none absolute -top-24 -right-24 h-56 w-56 bg-[#e3b341]/30 blur-3xl" />
          <div aria-hidden className="animate-blob pointer-events-none absolute -bottom-32 -left-20 h-56 w-56 bg-[#a3e635]/25 blur-3xl [animation-delay:-6s]" />
          <div className="relative border-b border-white/10 px-4 pt-4 pb-3 sm:px-6 lg:pt-7 lg:pb-6">
            <p className="hidden items-center gap-2 text-[11px] font-bold tracking-[0.28em] text-[#E8C87E] uppercase lg:flex">
              <Sprout className="h-4 w-4" /> GreenBasket
            </p>
            <div className="flex items-center gap-3 lg:mt-5 lg:gap-3.5">
              {user.image ? (
                <SafeImage src={user.image} alt={user.name} width={52} height={52} className="glow-lime h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-[#a3e635] lg:h-[52px] lg:w-[52px]" />
              ) : (
                <span className="glow-lime flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f6d365] via-[#e3b341] to-[#a3e635] text-[#04170f] ring-1 ring-[#f6d365] lg:h-[52px] lg:w-[52px]">
                  <Sprout className="h-6 w-6" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-gradient-gold font-display text-lg leading-tight font-semibold tracking-tight break-words lg:text-[1.35rem]">{title}</p>
                <p className="mt-0.5 text-xs font-semibold break-words text-[#EDE3CB]" title={user.name}>{user.name}</p>
                <p className="hidden text-[11px] leading-snug break-all text-[#EDE3CB]/80 lg:block" title={user.email}>{user.email}</p>
              </div>
            </div>
            <span aria-hidden className="mt-3 hidden h-px bg-gradient-to-r from-[#C6A15B] via-[#E8C87E]/60 to-transparent lg:mt-6 lg:block" />
          </div>
          <nav className="no-scrollbar relative flex flex-nowrap gap-1.5 overflow-x-auto overscroll-x-contain p-3 pb-2 [mask-image:linear-gradient(to_right,black_92%,transparent_100%)] lg:flex-col lg:overflow-visible lg:p-3.5 lg:[mask-image:none]" aria-label="Dashboard">
            {nav.map((item, i) => {
              // Exact matching only, so nested routes never double-highlight.
              const active = pathname === item.href;
              return (
                <motion.div
                  key={item.href}
                  initial={{ x: -16 }}
                  animate={{ x: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.05, ease: "easeOut" }}
                  className="shrink-0 lg:w-full"
                >
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`btn-shine group relative flex min-h-11 items-center gap-2.5 overflow-hidden rounded-full px-3.5 py-2.5 text-sm whitespace-nowrap sm:px-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition duration-300 outline-none hover:-translate-y-0.5 hover:scale-[1.02] focus-visible:ring-4 focus-visible:ring-[#e3b341]/60 active:scale-[0.98] lg:rounded-2xl ${
                      active
                        ? "font-bold text-[#04170f]"
                        : "glass-dark font-medium text-[#f5f1d6]/80 hover:text-white hover:ring-1 hover:ring-[#a3e635]/50 lg:hover:translate-x-1.5"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="dashboard-active-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="glow-lime absolute inset-0 rounded-full bg-gradient-to-r from-[#f6d365] via-[#e3b341] to-[#a3e635] ring-1 ring-[#f6d365] lg:rounded-2xl"
                        aria-hidden
                      />
                    )}
                    <span className="relative z-10 flex shrink-0 items-center justify-center transition duration-300 group-hover:scale-110 group-hover:-rotate-6">{item.icon}</span>
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                </motion.div>
              );
            })}
          </nav>
          <div className="relative mx-3 mb-3 flex gap-2 border-t border-white/10 pt-3 lg:mx-3.5 lg:mb-3.5 lg:block lg:space-y-1">
            <Link
              href="/"
              className="btn-shine glass-dark relative flex min-h-11 flex-1 items-center justify-center gap-2 overflow-hidden rounded-2xl px-3 py-2.5 text-sm font-medium whitespace-nowrap text-[#f5f1d6]/85 transition duration-300 outline-none hover:text-white hover:ring-1 hover:ring-[#a3e635]/50 focus-visible:ring-4 focus-visible:ring-[#e3b341]/60 active:scale-[0.98] lg:w-full lg:justify-start lg:px-4"
            >
              <Home className="h-4.5 w-4.5" /> Back to shop
            </Link>
            <button type="button"
              onClick={async () => {
                if (loggingOut) return;
                setLoggingOut(true);
                try {
                  await signOut();
                  qc.clear();
                  router.push("/");
                  router.refresh();
                } finally {
                  setLoggingOut(false);
                }
              }}
              disabled={loggingOut}
              className="btn-shine glass-dark relative flex min-h-11 flex-1 items-center justify-center gap-2 overflow-hidden rounded-2xl px-3 py-2.5 text-left text-sm font-medium whitespace-nowrap text-[#f0b8a6] transition duration-300 outline-none hover:text-white hover:ring-1 hover:ring-[#e3b341]/60 focus-visible:ring-4 focus-visible:ring-[#e3b341]/60 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 lg:w-full lg:justify-start lg:px-4"
            >
              {loggingOut ? <Loader2 className="h-4.5 w-4.5 animate-spin" /> : <LogOut className="h-4.5 w-4.5" />}
              {loggingOut ? "Logging out…" : "Logout"}
            </button>
          </div>
        </motion.aside>

        <motion.main
          id="main-content"
          key={pathname}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: [0.2, 0.8, 0.2, 1] }}
          className="mesh-ivory relative isolate min-w-0 overflow-x-clip rounded-[2rem] border border-[#c9a227]/45 p-4 break-words shadow-luxe sm:p-6 lg:p-8"
        >
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-br from-[#0d4a34]/70 via-[#14503a]/55 to-[#1a6b4a]/70" />
          <div aria-hidden className="animate-blob pointer-events-none absolute -top-20 right-16 -z-10 h-56 w-56 bg-[#e3b341]/25 blur-3xl" />
          <div aria-hidden className="animate-blob pointer-events-none absolute -bottom-24 left-10 -z-10 h-56 w-56 bg-[#a3e635]/25 blur-3xl [animation-delay:-6s]" />
          <div className="mb-6 flex items-center gap-3">
            <p className="text-[11px] font-bold tracking-[0.28em] text-[#f2c230] uppercase">
              The GreenBasket Atelier
            </p>
            <span aria-hidden className="h-0.5 flex-1 rounded-full bg-gradient-to-r from-[#c9a227] via-[#e3b341] to-[#a3e635]" />
            <p className="hidden max-w-48 truncate text-xs font-medium text-[#cfe3b8] sm:block">{user.name}</p>
          </div>
          {deactivated && (
            <div className="mb-6 flex items-start gap-3 rounded-[1.5rem] border border-red-300/70 bg-[#450a0a]/80 p-5 text-red-300 shadow-card">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-display text-lg font-semibold">Your account is deactivated</p>
                <p className="mt-1 text-sm">
                  An administrator has deactivated this account, so store tools are
                  unavailable. Please contact GreenBasket support if you believe
                  this is a mistake.
                </p>
              </div>
            </div>
          )}
          {children}
        </motion.main>
      </div>
      {showAi && <AiAssistant />}
    </div>
  );
}
