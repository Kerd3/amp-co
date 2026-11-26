"use client";

import { useId, useState } from "react";
import { clampQuantity } from "@/lib/product-page";

type QuantityStepperProps = {
  value: number;
  max: number;
  onChange: (quantity: number) => void;
  disabled?: boolean;
  label?: string;
  /** Keeps the label for screen readers only, for compact cart rows. */
  hideLabel?: boolean;
  /** Names the item on the +/- buttons when several steppers share a page. */
  itemName?: string;
};

const stepButton =
  "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center text-lg text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

/** Minus, number field and plus. Typed values are clamped to 1..max when the field loses focus. */
export function QuantityStepper({
  value,
  max,
  onChange,
  disabled = false,
  label = "Quantity",
  hideLabel = false,
  itemName,
}: QuantityStepperProps) {
  const suffix = itemName ? ` of ${itemName}` : "";
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    if (draft !== null) onChange(clampQuantity(Number(draft), max));
    setDraft(null);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={hideLabel ? "sr-only" : "text-sm font-medium text-foreground"}>
        {label}
      </label>
      <div className="inline-flex w-fit items-center overflow-hidden rounded-lg border border-input-border bg-card">
        <button
          type="button"
          aria-label={`Decrease quantity${suffix}`}
          disabled={disabled || value <= 1}
          onClick={() => onChange(clampQuantity(value - 1, max))}
          className={stepButton}
        >
          <span aria-hidden="true">&minus;</span>
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={1}
          max={Math.max(1, max)}
          value={draft ?? String(value)}
          disabled={disabled}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") commit();
          }}
          className="h-11 w-14 [appearance:textfield] border-x border-border bg-transparent text-center text-base text-foreground tabular-nums focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <button
          type="button"
          aria-label={`Increase quantity${suffix}`}
          disabled={disabled || value >= max}
          onClick={() => onChange(clampQuantity(value + 1, max))}
          className={stepButton}
        >
          <span aria-hidden="true">+</span>
        </button>
      </div>
    </div>
  );
}
