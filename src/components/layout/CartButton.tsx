import Link from "next/link";
import { ShoppingBagIcon } from "@/components/shared/icons";

export function cartLabel(count: number): string {
  return `Cart, ${count} ${count === 1 ? "item" : "items"}`;
}

/**
 * Header cart control. Links to the cart page for now; build step 8 connects
 * the cart store (count) and opens the mini cart instead.
 */
export function CartButton({ count }: { count: number }) {
  return (
    <Link
      href="/cart"
      aria-label={cartLabel(count)}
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
    </Link>
  );
}
