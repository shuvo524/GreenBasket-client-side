import type { Metadata } from "next";
import ManagerLayout from "./shell";

// SSR title for the Store Manager Dashboard overview (child routes override in their own layouts).
export const metadata: Metadata = { title: { default: "Store Manager Dashboard", template: "%s | GreenBasket" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ManagerLayout>{children}</ManagerLayout>;
}
