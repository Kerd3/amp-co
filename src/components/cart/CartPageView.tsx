"use client";

import { CartLine } from "./CartLine";
import { CartSummary } from "./CartSummary";
import { EmptyCart } from "./EmptyCart";
import { useCart } from "./useCart";

function CartSkeleton() {
  return (
    <div aria-busy="true" className="mt-8">
      <p className="sr-only" role="status">
        Loading your cart
      </p>
      <div aria-hidden="true" className="flex flex-col gap-4">
        {[0, 1].map((i) => (
          <div key={i} className="flex gap-4">
            <div className="size-24 animate-pulse rounded-lg bg-surface sm:size-28" />
            <div className="flex flex-1 flex-col gap-2 pt-1">
              <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
              <div className="h-4 w-1/4 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The cart page body. Waits for the saved cart so it never flashes "empty". */
export function CartPageView() {
  const cart = useCart();

  return (
    <>
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Your cart
      </h1>

      {!cart.hydrated ? (
        <CartSkeleton />
      ) : cart.isEmpty ? (
        <div className="mt-8 rounded-lg border border-border bg-card">
          <EmptyCart />
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_24rem] lg:items-start">
          <section aria-label="Items in your cart">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {cart.count} {cart.count === 1 ? "item" : "items"}
            </p>
            <ul className="mt-2 divide-y divide-border border-y border-border">
              {cart.lines.map((line) => (
                <CartLine
                  key={`${line.item.productId}:${line.item.color}`}
                  line={line}
                  currency={cart.currency}
                />
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="summary-heading"
            className="rounded-lg border border-border bg-card p-6 lg:sticky lg:top-24"
          >
            <h2
              id="summary-heading"
              className="mb-4 font-heading text-lg font-semibold text-foreground"
            >
              Order summary
            </h2>
            <CartSummary totals={cart} currency={cart.currency} />
          </section>
        </div>
      )}
    </>
  );
}
