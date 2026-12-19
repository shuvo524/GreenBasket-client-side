"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";

const TITLES: Record<string, string> = {
  "/": "GreenBasket — Fresh Groceries Delivered",
  "/shop": "Shop Groceries",
  "/login": "Login",
  "/register": "Create Account",
  "/privacy": "Privacy Policy",
  "/privacy-policy": "Privacy Policy",
  "/payment/success": "Payment Successful",
  "/payment/cancel": "Payment Cancelled",
  "/payment/fail": "Payment Failed",
  "/success": "Payment Successful",
  "/cancel": "Payment Cancelled",
  "/fail": "Payment Failed",
  "/dashboard": "Dashboard",
  "/dashboard/customer": "Customer Dashboard",
  "/dashboard/customer/my-cart": "My Cart",
  "/dashboard/customer/checkout": "Checkout",
  "/dashboard/customer/my-orders": "My Orders",
  "/dashboard/customer/wishlist": "My Wishlist",
  "/dashboard/customer/profile": "My Profile",
  "/dashboard/manager": "Store Manager Dashboard",
  "/dashboard/manager/my-store": "My Store",
  "/dashboard/manager/add-product": "Add Product",
  "/dashboard/manager/manage-orders": "Manage Orders",
  "/dashboard/manager/profile": "My Profile",
  "/dashboard/admin": "Admin Dashboard",
  "/dashboard/admin/managers": "Store Managers",
  "/dashboard/admin/transactions": "Transactions",
  "/dashboard/admin/stores": "Stores",
  "/dashboard/admin/coupons": "Coupons",
  "/dashboard/admin/profile": "My Profile",
};

/**
 * Per-route document titles for client pages + scroll-to-top on navigation.
 * (Server pages such as privacy also export metadata; the product page sets
 * its own title once the product name loads.)
 */
export default function RouteEffects() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    const base = TITLES[pathname];
    if (base) {
      document.title = pathname === "/" ? base : `${base} | GreenBasket`;
    } else if (pathname.startsWith("/products/")) {
      document.title = "Product Details | GreenBasket";
    } else {
      document.title = "GreenBasket — Fresh Groceries Delivered";
    }

    if (first.current) {
      first.current = false;
      return;
    }
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [pathname]);

  return null;
}


/** Gold→lime reading-progress bar pinned to the very top of the viewport. */
export function ScrollProgress() {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    mass: 0.4,
  });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX: reduceMotion ? scrollYProgress : scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-gradient-to-r from-leaf-600 via-gold-light to-lime-pop shadow-[0_2px_12px_rgb(201_162_39/0.55)]"
    />
  );
}

/**
 * Route transition: transform-only slide on every pathname change.
 * No opacity fade, so first paint is never blank if JS/hydration lags.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      key={pathname}
      initial={reduceMotion ? false : { y: 18 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.42, ease: [0.2, 0.8, 0.2, 1] }}
      className="min-w-0"
    >
      {children}
    </motion.div>
  );
}
