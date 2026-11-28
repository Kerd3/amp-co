"use client";

import Link from "next/link";
import { ProductImage } from "@/components/products/ProductImage";
import { QuantityStepper } from "@/components/products/QuantityStepper";
import { useProductImage } from "@/components/shared/ImageManifest";
import type { PricedLine } from "@/lib/cart";
import { useCartStore } from "@/lib/cart-store";
import { formatMoney, type Currency } from "@/lib/money";

type CartLineProps = {
  line: PricedLine;
  currency: Currency;
  /** Smaller image for the mini cart. */
  compact?: boolean;
  /** Called when the product link is followed, for example to close the mini cart. */
  onNavigate?: () => void;
};

export function CartLine({ line, currency, compact = false, onNavigate }: CartLineProps) {
  const { item, product, color, unitPrice, lineTotal, available } = line;
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);
  const image = useProductImage(item.productId, item.color);
  const itemName = `${product.name} (${color.name})`;

  return (
    <li className="flex gap-4 py-5">
      <div
        className={`relative shrink-0 overflow-hidden rounded-lg bg-surface ${compact ? "size-20" : "size-24 sm:size-28"}`}
      >
        <ProductImage
          src={image}
          alt=""
          // The name sits right next to the image, so the placeholder shows only its icon.
          label=""
          sizes={compact ? "80px" : "112px"}
          // On the short cart page a thumbnail is often the largest element on screen,
          // so load it right away; the mini cart only opens on click, so it stays lazy.
          loading={compact ? undefined : "eager"}
          className={available ? "" : "opacity-50"}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/product/${product.slug}`}
              onClick={onNavigate}
              className="rounded-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {product.name}
            </Link>
            <p className="text-sm text-muted-foreground">{color.name}</p>
            {available && item.quantity > 1 && (
              <p className="text-sm text-muted-foreground tabular-nums">
                {formatMoney(unitPrice, currency)} each
              </p>
            )}
          </div>
          {available ? (
            <p className="shrink-0 font-semibold text-foreground tabular-nums">
              {formatMoney(lineTotal, currency)}
            </p>
          ) : (
            <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-muted px-2.5 text-xs font-semibold text-muted-foreground">
              No longer available
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          {available ? (
            <QuantityStepper
              value={item.quantity}
              max={color.stock}
              hideLabel
              label={`Quantity, ${itemName}`}
              itemName={itemName}
              onChange={(quantity) => setQuantity(item, quantity)}
            />
          ) : (
            <p className="text-sm text-muted-foreground">Sold out. Remove it to check out.</p>
          )}
          <button
            type="button"
            onClick={() => remove(item)}
            aria-label={`Remove ${itemName}`}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-md px-1 text-sm font-medium text-muted-foreground underline underline-offset-4 transition-colors duration-150 hover:text-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
