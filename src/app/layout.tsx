import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { InlineScript } from "@/components/shared/InlineScript";
import { StoreHydrator } from "@/components/shared/StoreHydrator";
import { CURRENCY_INIT_SCRIPT } from "@/lib/currency-script";
import { DEFAULT_CURRENCY } from "@/lib/money";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Amp & Co.",
  description: "Headphones, earbuds, wearables, speakers and accessories from Amp & Co.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-currency={DEFAULT_CURRENCY}
      // The inline script below may change data-currency before React hydrates.
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <InlineScript html={CURRENCY_INIT_SCRIPT} />
      </head>
      <body className="flex min-h-full flex-col">
        <StoreHydrator />
        {children}
      </body>
    </html>
  );
}
