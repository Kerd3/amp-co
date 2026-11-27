import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopBrowser } from "@/components/shop/ShopBrowser";
import { ShopSkeleton } from "@/components/shop/ShopSkeleton";
import { PRODUCTS } from "@/data/products";
import { resolveImage } from "@/lib/public-images";

export const metadata: Metadata = {
  title: "Shop",
  description: "All Amp & Co. headphones, earbuds, wearables, speakers and accessories.",
};

export default function ShopPage() {
  const items = PRODUCTS.map((product) => ({
    product,
    image: resolveImage(product.colors[0].images[0]),
  }));

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:py-12">
      {/* useSearchParams needs a Suspense boundary so the rest of the page can be prerendered. */}
      <Suspense fallback={<ShopSkeleton />}>
        <ShopBrowser items={items} />
      </Suspense>
    </div>
  );
}
