"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { placeOrder } from "@/app/checkout/actions";
import { useCart } from "@/components/cart/useCart";
import { useCartStore } from "@/lib/cart-store";
import { useCurrencyStore } from "@/lib/currency-store";
import { formatMoney } from "@/lib/money";
import { orderPath, type PlaceOrderResult } from "@/lib/orders";
import { showToast } from "@/lib/toast-store";
import { CheckoutForm, type PlaceOrderHandler } from "./CheckoutForm";
import { OrderSummary } from "./OrderSummary";

export const NETWORK_ERROR =
  "We couldn't reach the store. Check your connection and try again; your order won't be placed twice.";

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
export function CheckoutView({ onPlaceOrder }: { onPlaceOrder?: PlaceOrderHandler }) {
  const cart = useCart();
  const router = useRouter();
  const [placed, setPlaced] = useState(false);
  // One key per checkout attempt. A retry after an error reuses it, so the
  // server returns the same order instead of creating a duplicate.
  const idempotencyKey = useRef<string | null>(null);
  // Emptying the cart after a successful order must not trigger the empty-cart redirect.
  const redirecting = cart.hydrated && cart.isEmpty && !placed;

  const submitOrder: PlaceOrderHandler = async (_values, raw) => {
    idempotencyKey.current ??= crypto.randomUUID();
    let result: PlaceOrderResult;
    try {
      result = await placeOrder({
        checkout: raw,
        items: useCartStore.getState().items,
        currency: useCurrencyStore.getState().currency,
        idempotencyKey: idempotencyKey.current,
      });
    } catch {
      showToast(NETWORK_ERROR, "error");
      return;
    }
    if (!result.ok) {
      showToast(result.error, "error");
      return;
    }
    setPlaced(true);
    idempotencyKey.current = null;
    useCartStore.getState().clear();
    // The private token in the link is what lets this shopper (and only them) see the order.
    router.push(orderPath(result.orderId, result.viewToken));
  };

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
            onPlaceOrder={onPlaceOrder ?? submitOrder}
            totalLabel={formatMoney(cart.total, cart.currency)}
            blocked={cart.hasUnavailable}
          />
        </div>
      )}
    </>
  );
}
