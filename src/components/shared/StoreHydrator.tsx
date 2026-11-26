"use client";

import { useEffect } from "react";
import { useCurrencyStore } from "@/lib/currency-store";

/** Loads persisted client stores after hydration. Rendered once in the root layout. */
export function StoreHydrator() {
  useEffect(() => {
    void useCurrencyStore.persist.rehydrate();
  }, []);
  return null;
}
