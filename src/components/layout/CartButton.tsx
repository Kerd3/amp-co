"use client";

import { ShoppingBagIcon } from "@/components/shared/icons";
import { cartCount } from "@/lib/cart";
import { useCartStore } from "@/lib/cart-store";

export function cartLabel(count: number): string {
  return `Cart, ${count} ${count === 1 ? "item" : "items"}`;
}

/** Header cart control: shows the item count and opens the mini cart. */
export function CartButton() {
  const count = useCartStore((state) => cartCount(state.items));
  const open = useCartStore((state) => state.miniCartOpen);
  const openMiniCart = useCartStore((state) => state.openMiniCart);

  return (
    <button
      type="button"
      onClick={openMiniCart}
      aria-label={cartLabel(count)}
      aria-haspopup="dialog"
      aria-expanded={open}
      className="relative inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <ShoppingBagIcon className="size-6" />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-0.5 right-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold text-on-accent tabular-nums"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}
