import Link from "next/link";
import { CATEGORIES } from "@/data/products";
import { hasStock } from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { Badge } from "./Badge";
import { Price } from "./Price";
import { ProductImage } from "./ProductImage";

export type ProductCardData = {
  product: Product;
  /** First image of the first colour, or null when the file is not there yet. */
  image: string | null;
};

const CATEGORY_NAMES = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.name]));

function listColours(names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/**
 * Product tile. The product name is the only link; its ::after stretches
 * over the whole card so the card is one click target and one tab stop.
 */
export function ProductCard({
  product,
  image,
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw",
  loading,
}: ProductCardData & { sizes?: string; loading?: "eager" | "lazy" }) {
  const inStock = hasStock(product);
  const colourNames = product.colors.map((c) => c.name);
  const badge = inStock ? product.badge : "sold-out";

  return (
    <article className="group relative flex w-full flex-col">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-surface">
        <ProductImage
          src={image}
          alt={`${product.name} in ${colourNames[0]}`}
          label={product.name}
          sizes={sizes}
          loading={loading}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {badge && <Badge variant={badge} className="absolute top-3 left-3" />}
      </div>

      <div className="mt-3 flex flex-1 flex-col gap-1">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          {CATEGORY_NAMES[product.category]}
        </p>
        <h3 className="text-base leading-snug font-medium text-foreground">
          <Link
            href={`/product/${product.slug}`}
            className="decoration-1 underline-offset-4 group-hover:underline after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ring"
          >
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <Price
            amount={product.salePrice ?? product.price}
            className={`font-semibold tabular-nums ${inStock ? "text-foreground" : "text-muted-foreground"}`}
          />
          <p className="sr-only">Available in {listColours(colourNames)}</p>
          <ul aria-hidden="true" className="flex gap-1.5">
            {product.colors.map((colour) => (
              <li
                key={colour.name}
                className="size-3.5 rounded-full ring-1 ring-foreground/20 ring-inset"
                style={{ backgroundColor: colour.hex }}
              />
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
