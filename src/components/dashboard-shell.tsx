"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { AlertTriangle, Home, LogOut, Sprout } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { dashboardPath, type Role } from "@/lib/types";
import { useCurrentUser } from "@/hooks/use-shop";
import { LoadingBlock } from "./ui";
import AiAssistant from "./ai-assistant";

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
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
        <LoadingBlock label="Checking your session…" />
      </div>
    );
  }

  const deactivated = user.status && user.status !== "active";

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="h-fit rounded-3xl border border-leaf-100 bg-white p-4 shadow-sm lg:sticky lg:top-24">
          <div className="flex items-center gap-3 border-b border-stone-100 pb-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-leaf-600 text-white">
              <Sprout className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-display font-semibold text-leaf-900">{title}</p>
              <p className="truncate text-xs text-stone-500">{user.name}</p>
            </div>
          </div>
          <nav className="mt-4 flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
            {nav.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== dashboardPath(role) && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium whitespace-nowrap transition lg:rounded-2xl ${
                    active
                      ? "bg-leaf-600 text-white shadow-sm"
                      : "text-stone-600 hover:bg-leaf-50 hover:text-leaf-700"
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 space-y-1 border-t border-stone-100 pt-4">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-sm font-medium text-stone-600 transition hover:bg-leaf-50 hover:text-leaf-700"
            >
              <Home className="h-4.5 w-4.5" /> Back to shop
            </Link>
            <button
              onClick={async () => {
                await signOut();
                router.push("/");
                router.refresh();
              }}
              className="flex w-full items-center gap-2.5 rounded-2xl px-4 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              <LogOut className="h-4.5 w-4.5" /> Logout
            </button>
          </div>
        </aside>

        <main className="min-w-0">
          {deactivated && (
            <div className="mb-6 flex items-start gap-3 rounded-3xl border border-red-200 bg-red-50 p-5 text-red-800">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">Your account is deactivated</p>
                <p className="mt-1 text-sm">
                  An administrator has deactivated this account, so store tools are
                  unavailable. Please contact GreenBasket support if you believe
                  this is a mistake.
                </p>
              </div>
            </div>
          )}
          {children}
        </main>
      </div>
      {showAi && <AiAssistant />}
    </div>
  );
}
