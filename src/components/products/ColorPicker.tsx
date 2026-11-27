"use client";

import { useId } from "react";
import type { ProductColor } from "@/lib/types";

type ColorPickerProps = {
  colors: ProductColor[];
  value: string;
  onChange: (colorName: string) => void;
};

/**
 * Native radio buttons styled as swatches, so arrow keys move between
 * colours. The colour name and "Sold out" are always written out, never
 * shown by colour alone.
 */
export function ColorPicker({ colors, value, onChange }: ColorPickerProps) {
  const name = useId();
  const selected = colors.find((c) => c.name === value);

  return (
    <fieldset>
      <legend className="text-sm font-medium text-foreground">
        Colour: <span className="font-normal text-muted-foreground">{selected?.name}</span>
        {selected && selected.stock === 0 && (
          <span className="font-normal text-muted-foreground"> (sold out)</span>
        )}
      </legend>
      <div className="mt-3 flex flex-wrap gap-3">
        {colors.map((color) => {
          const soldOut = color.stock === 0;
          return (
            <label key={color.name} className="relative cursor-pointer">
              <input
                type="radio"
                name={name}
                value={color.name}
                checked={color.name === value}
                onChange={() => onChange(color.name)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-full ring-1 ring-border ring-offset-2 transition-shadow duration-150 peer-checked:ring-2 peer-checked:ring-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ring"
              >
                <span
                  className="relative size-9 overflow-hidden rounded-full ring-1 ring-foreground/15 ring-inset"
                  style={{ backgroundColor: color.hex }}
                >
                  {soldOut && (
                    <span className="absolute top-1/2 left-1/2 h-px w-12 -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-muted-foreground" />
                  )}
                </span>
              </span>
              <span className="sr-only">
                {color.name}
                {soldOut ? ", sold out" : ""}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
