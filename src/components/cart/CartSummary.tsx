"use client";

import type { ReactNode } from "react";
import { Button, ButtonLink } from "@/components/shared/Button";
import { AlertCircleIcon, BanknoteIcon, TruckIcon } from "@/components/shared/icons";
import type { CartTotals } from "@/lib/cart";
import { formatMoney, type Currency } from "@/lib/money";
import { BUNDLE_DISCOUNT_PERCENT } from "@/lib/shop-rules";

type CartSummaryProps = {
  totals: CartTotals;
  currency: Currency;
  /** Extra action under Checkout, for example "View cart" in the mini cart. */
  secondaryAction?: ReactNode;
  onCheckout?: () => void;
};

function bundleHint(totals: CartTotals): string | null {
  if (totals.bundleApplied) return null;
  const categories = totals.lines.filter((l) => l.available).map((l) => l.product.category);
  const hasAudio = categories.some((c) => c === "headphones" || c === "earbuds");
  const hasSpeaker = categories.includes("speakers");
  if (hasAudio) return `Add any speaker to save ${BUNDLE_DISCOUNT_PERCENT}% with the bundle offer.`;
  if (hasSpeaker)
    return `Add headphones or earbuds to save ${BUNDLE_DISCOUNT_PERCENT}% with the bundle offer.`;
  return null;
}

export function CartSummary({ totals, currency, secondaryAction, onCheckout }: CartSummaryProps) {
  const money = (amount: number) => formatMoney(amount, currency);
  const hint = bundleHint(totals);

  return (
    <div className="flex flex-col gap-4">
      <dl className="flex flex-col gap-2 text-sm">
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
        <div className="mt-2 flex justify-between gap-4 border-t border-border pt-3 text-base font-semibold">
          <dt className="text-foreground">Total</dt>
          <dd className="text-foreground tabular-nums">{money(totals.total)}</dd>
        </div>
      </dl>

      <div aria-live="polite" className="flex flex-col gap-2 text-sm">
        {totals.freeShippingRemaining > 0 && (
          <p className="flex items-start gap-2 text-muted-foreground">
            <TruckIcon className="mt-0.5 size-4 shrink-0" />
            <span>
              Add{" "}
              <span className="font-medium text-foreground">
                {money(totals.freeShippingRemaining)}
              </span>{" "}
              more for free shipping.
            </span>
          </p>
        )}
        {hint && <p className="text-muted-foreground">{hint}</p>}
        {totals.hasUnavailable && (
          <p className="flex items-start gap-2 font-medium text-destructive">
            <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
            Remove items that are no longer available to check out.
          </p>
        )}
      </div>

      {totals.hasUnavailable ? (
        <Button size="lg" fullWidth disabled>
          Checkout
        </Button>
      ) : (
        <ButtonLink href="/checkout" size="lg" fullWidth onClick={onCheckout}>
          Checkout
        </ButtonLink>
      )}
      {secondaryAction}
      <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <BanknoteIcon className="size-4" />
        Pay with cash when your order arrives.
      </p>
    </div>
  );
}
