import type { Metadata } from "next";
import AdminLayout from "./shell";

// SSR title for the Admin Dashboard overview (child routes override in their own layouts).
export const metadata: Metadata = { title: { default: "Admin Dashboard", template: "%s | GreenBasket" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AdminLayout>{children}</AdminLayout>;
}
