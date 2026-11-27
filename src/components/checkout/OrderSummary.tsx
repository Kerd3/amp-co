import Link from "next/link";
import type { CartTotals } from "@/lib/cart";
import { formatMoney, type Currency } from "@/lib/money";
import { BUNDLE_DISCOUNT_PERCENT } from "@/lib/shop-rules";

/** Items and totals, ending with the amount to pay the courier. */
export function OrderSummary({ totals, currency }: { totals: CartTotals; currency: Currency }) {
  const money = (amount: number) => formatMoney(amount, currency);
  const available = totals.lines.filter((line) => line.available);

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-3 text-sm">
        {available.map(({ item, product, color, lineTotal }) => (
          <li key={`${item.productId}:${item.color}`} className="flex justify-between gap-4">
            <span className="min-w-0">
              <span className="font-medium text-foreground">{product.name}</span>
              <span className="block text-muted-foreground">
                {color.name} &times; {item.quantity}
              </span>
            </span>
            <span className="shrink-0 text-foreground tabular-nums">{money(lineTotal)}</span>
          </li>
        ))}
      </ul>

      <dl className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Subtotal</dt>
          <dd className="text-foreground tabular-nums">{money(totals.subtotal)}</dd>
        </div>
        {totals.bundleApplied && (
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Bundle discount ({BUNDLE_DISCOUNT_PERCENT}%)</dt>
            <dd className="text-success tabular-nums">&minus;{money(totals.discount)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Shipping</dt>
          <dd className="text-foreground tabular-nums">
            {totals.shipping === 0 ? "Free" : money(totals.shipping)}
          </dd>
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-border pt-3">
          <dt className="font-semibold text-foreground">Amount to pay on delivery</dt>
          <dd className="text-lg font-semibold text-foreground tabular-nums">
            {money(totals.total)}
          </dd>
        </div>
      </dl>

      <Link
        href="/cart"
        className="inline-flex min-h-11 items-center self-start rounded-sm text-sm font-medium text-foreground underline underline-offset-4 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Edit cart
      </Link>
    </div>
  );
}
