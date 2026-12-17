import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import Providers from "@/components/providers";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "GreenBasket — Smart Grocery Marketplace & Delivery",
  description:
    "Order fresh groceries from local stores, track delivery, pay by cash or card, and get help from the GreenBasket AI shopping assistant.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-cream">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
