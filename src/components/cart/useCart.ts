"use client";

import { getProductById } from "@/data/products";
import { cartCount, priceCart, type CartTotals } from "@/lib/cart";
import { useCartStore } from "@/lib/cart-store";
import { useCurrencyStore } from "@/lib/currency-store";
import type { Currency } from "@/lib/money";

/** Cart items priced in the selected currency, plus hydration state and the item count. */
export function useCart(): CartTotals & { currency: Currency; hydrated: boolean; count: number } {
  const items = useCartStore((state) => state.items);
  const hydrated = useCartStore((state) => state.hydrated);
  const currency = useCurrencyStore((state) => state.currency);
  return {
    ...priceCart(items, getProductById, currency),
    currency,
    hydrated,
    count: cartCount(items),
  };
}
