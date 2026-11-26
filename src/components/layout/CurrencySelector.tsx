"use client";

import { useId } from "react";
import { useCurrencyStore } from "@/lib/currency-store";
import { CURRENCIES, CURRENCY_NAMES, CURRENCY_SYMBOLS, isCurrency } from "@/lib/money";

/**
 * Header currency picker. A native <select> gives full keyboard and screen
 * reader support for free; text-base (16px) stops iOS zooming on focus.
 */
export function CurrencySelector() {
  const id = useId();
  const currency = useCurrencyStore((state) => state.currency);
  const setCurrency = useCurrencyStore((state) => state.setCurrency);

  return (
    <div className="relative inline-flex">
      <label htmlFor={id} className="sr-only">
        Currency
      </label>
      <select
        id={id}
        value={currency}
        onChange={(event) => {
          if (isCurrency(event.target.value)) setCurrency(event.target.value);
        }}
        className="h-11 cursor-pointer appearance-none rounded-md border border-foreground/20 bg-background py-0 pr-9 pl-3 text-base font-medium text-foreground transition-colors duration-150 hover:border-foreground/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        {CURRENCIES.map((code) => (
          <option key={code} value={code} title={CURRENCY_NAMES[code]}>
            {`${code} (${CURRENCY_SYMBOLS[code]})`}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="currentColor"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-foreground/60"
      >
        <path
          fillRule="evenodd"
          d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
          clipRule="evenodd"
        />
      </svg>
    </div>
  );
}
