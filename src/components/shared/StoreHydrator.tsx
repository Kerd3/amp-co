"use client";

import { useEffect } from "react";
import { CART_STORAGE_KEY, useCartStore } from "@/lib/cart-store";
import { useCurrencyStore } from "@/lib/currency-store";
import { showToast } from "@/lib/toast-store";

async function loadCart() {
  await useCartStore.persist.rehydrate();
  for (const notice of useCartStore.getState().reconcile()) showToast(notice, "info");
}

/**
 * Loads persisted client stores after hydration (currency first, so cart
 * totals render in the right currency) and keeps the cart in sync across tabs.
 * Rendered once in the root layout.
 */
export function StoreHydrator() {
  useEffect(() => {
    void (async () => {
      await useCurrencyStore.persist.rehydrate();
      await loadCart();
    })();

    const onStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) void loadCart();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return null;
}
