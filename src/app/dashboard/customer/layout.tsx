import type { Metadata } from "next";
import CustomerLayout from "./shell";

// SSR title for the Customer Dashboard overview (child routes override in their own layouts).
export const metadata: Metadata = { title: { default: "Customer Dashboard", template: "%s | GreenBasket" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <CustomerLayout>{children}</CustomerLayout>;
}
