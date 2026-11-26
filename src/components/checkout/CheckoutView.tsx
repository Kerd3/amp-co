"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useCart } from "@/components/cart/useCart";
import { formatMoney } from "@/lib/money";
import { showToast } from "@/lib/toast-store";
import { CheckoutForm, type PlaceOrderHandler } from "./CheckoutForm";
import { OrderSummary } from "./OrderSummary";

/** Until the place-order server action lands in build step 10. */
const notSavedYet: PlaceOrderHandler = () => {
  showToast(
    "Your details look good. Saving orders arrives in the next update, so nothing was ordered.",
    "info",
  );
};

function CheckoutSkeleton() {
  return (
    <div aria-busy="true" className="mt-8">
      <p className="sr-only" role="status">
        Loading checkout
      </p>
      <div aria-hidden="true" className="grid gap-10 lg:grid-cols-[1fr_24rem]">
        <div className="flex flex-col gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-11 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-lg bg-muted" />
      </div>
    </div>
  );
}

/**
 * Checkout body. Waits for the saved cart, then sends shoppers with an empty
 * cart back to /cart (spec). Totals follow the selected currency live.
 */
export function CheckoutView({ onPlaceOrder = notSavedYet }: { onPlaceOrder?: PlaceOrderHandler }) {
  const cart = useCart();
  const router = useRouter();
  const redirecting = cart.hydrated && cart.isEmpty;

  useEffect(() => {
    if (redirecting) router.replace("/cart");
  }, [redirecting, router]);

  return (
    <>
      <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Checkout
      </h1>

      {!cart.hydrated || redirecting ? (
        <CheckoutSkeleton />
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_24rem] lg:items-start">
          <section
            aria-labelledby="order-summary-heading"
            className="rounded-lg border border-border bg-card p-6 lg:sticky lg:top-24 lg:order-last"
          >
            <h2
              id="order-summary-heading"
              className="mb-4 font-heading text-lg font-semibold text-foreground"
            >
              Order summary
            </h2>
            <OrderSummary totals={cart} currency={cart.currency} />
          </section>

          <CheckoutForm
            onPlaceOrder={onPlaceOrder}
            totalLabel={formatMoney(cart.total, cart.currency)}
            blocked={cart.hasUnavailable}
          />
        </div>
      )}
    </>
  );
}
