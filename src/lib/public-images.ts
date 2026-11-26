import { existsSync } from "node:fs";
import path from "node:path";
import { manifestKey, type ImageManifest } from "./image-manifest";

/**
 * Server only. Returns the path when the file exists in /public, otherwise
 * null so the UI shows a placeholder instead of requesting a missing image.
 * Product photos arrive from Google Flow over time (docs/IMAGE-PROMPTS.md).
 */
export function resolveImage(src: string | undefined): string | null {
  if (!src) return null;
  return existsSync(path.join(process.cwd(), "public", src)) ? src : null;
}

export const HERO_IMAGE = "/images/hero/hero-hp-studio.webp";

export const PROMO_IMAGE = "/images/lifestyle/bundle-promo.webp";

export const categoryImagePath = (categoryId: string) => `/images/categories/${categoryId}.webp`;

/** First image per product colour, for client components such as the cart. */
export function productImageManifest(
  products: readonly { id: string; colors: { name: string; images: string[] }[] }[],
): ImageManifest {
  return Object.fromEntries(
    products.flatMap((product) =>
      product.colors.map((color) => [
        manifestKey(product.id, color.name),
        resolveImage(color.images[0]),
      ]),
    ),
  );
}
