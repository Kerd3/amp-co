import type { Metadata } from "next";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import { MiniCart } from "@/components/cart/MiniCart";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ImageManifestProvider } from "@/components/shared/ImageManifest";
import { InlineScript } from "@/components/shared/InlineScript";
import { StoreHydrator } from "@/components/shared/StoreHydrator";
import { Toaster } from "@/components/shared/Toaster";
import { CURRENCY_INIT_SCRIPT } from "@/lib/currency-script";
import { PRODUCTS } from "@/data/products";
import { DEFAULT_CURRENCY } from "@/lib/money";
import { productImageManifest } from "@/lib/public-images";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  // Preload only basic Latin; extended characters (₱, accents) still load on demand.
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  // Preload only basic Latin; extended characters (₱, accents) still load on demand.
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: { default: "Amp & Co.", template: "%s | Amp & Co." },
  description: "Headphones, earbuds, wearables, speakers and accessories from Amp & Co.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-currency={DEFAULT_CURRENCY}
      // The inline script below may change data-currency before React hydrates.
      suppressHydrationWarning
      className={`${dmSans.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <head>
        <InlineScript html={CURRENCY_INIT_SCRIPT} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <a
          href="#main"
          className="sr-only z-50 rounded-lg bg-primary px-4 py-3 text-on-primary focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Skip to content
        </a>
        <ImageManifestProvider manifest={productImageManifest(PRODUCTS)}>
          <StoreHydrator />
          <Header />
          <main id="main" tabIndex={-1} className="flex flex-1 flex-col focus:outline-none">
            {children}
          </main>
          <Footer />
          <MiniCart />
          <Toaster />
        </ImageManifestProvider>
      </body>
    </html>
  );
}
