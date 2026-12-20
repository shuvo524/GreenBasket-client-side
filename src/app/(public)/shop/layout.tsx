import type { Metadata } from "next";

// SSR title for this client page (metadata cannot live in a "use client" file).
export const metadata: Metadata = {
  title: "Shop Groceries",
  description: "Browse fresh groceries from local stores on GreenBasket.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
