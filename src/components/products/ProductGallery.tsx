"use client";

import { useState } from "react";
import { IMAGE_VIEWS } from "@/data/products";
import { ProductImage } from "./ProductImage";

const VIEW_LABELS: Record<(typeof IMAGE_VIEWS)[number], string> = {
  front: "Front",
  angle: "Angle",
  detail: "Detail",
};

type ProductGalleryProps = {
  productName: string;
  colorName: string;
  /** One entry per view (front, angle, detail); null when the file is missing. */
  images: (string | null)[];
};

/**
 * Main image plus thumbnail buttons. Give it `key={colorName}` so picking a
 * colour resets it to the front view.
 */
export function ProductGallery({ productName, colorName, images }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const view = (index: number) => VIEW_LABELS[IMAGE_VIEWS[index]] ?? `View ${index + 1}`;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface">
        <ProductImage
          src={images[active] ?? null}
          alt={`${productName} in ${colorName}, ${view(active).toLowerCase()} view`}
          label={`${productName} (${colorName}, ${view(active).toLowerCase()})`}
          sizes="(min-width: 1024px) 50vw, 100vw"
          preload={active === 0}
        />
      </div>

      <div role="group" aria-label="Product images" className="flex gap-3">
        {images.map((src, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Show ${view(index).toLowerCase()} view`}
            aria-pressed={index === active}
            onClick={() => setActive(index)}
            className={`relative size-18 cursor-pointer overflow-hidden rounded-lg bg-surface ring-offset-2 transition-shadow duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:size-20 ${
              index === active
                ? "ring-2 ring-primary"
                : "ring-1 ring-border hover:ring-input-border"
            }`}
          >
            {src ? (
              // The thumbnails sit right under the main image, so they are on screen
              // when the page opens. Eager also keeps Next's dev LCP check accurate:
              // it tracks images by URL, and a lazy thumbnail of the main photo made
              // the preloaded main image look lazy.
              <ProductImage src={src} alt="" label="" sizes="80px" loading="eager" />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center text-xs font-medium text-muted-foreground">
                {view(index)}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
