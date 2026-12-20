import type { Metadata } from "next";

// SSR title for this client page (metadata cannot live in a "use client" file).
export const metadata: Metadata = {
  title: "Payment Successful",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
