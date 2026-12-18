import type { Metadata, Viewport } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import Providers from "@/components/providers";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

export const metadata: Metadata = {
  title: {
    default: "GreenBasket — Fresh Groceries Delivered",
    template: "%s | GreenBasket",
  },
  description:
    "Order fresh groceries from local stores, track delivery, pay by cash or card, and get help from the GreenBasket AI shopping assistant.",
  applicationName: "GreenBasket",
  // Favicon + touch icon come from src/app/icon.svg and src/app/apple-icon.png.
};

export const viewport: Viewport = {
  themeColor: "#0a3d2c",
  width: "device-width",
  initialScale: 1,
  // Lets env(safe-area-inset-*) work for the AI widget / bottom bars.
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="flex min-h-dvh flex-col overflow-x-clip bg-[#0d4a34] text-ink">
        <a
          href="#main-content"
          className="sr-only z-[70] rounded-full bg-leaf-950 px-5 py-3 font-bold text-cream focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
