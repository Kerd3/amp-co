"use client";

/** count is optional: leave it out where a number would mislead (e.g. a curated selection). */
export type FilterOption<T extends string> = { id: T; label: string; count?: number };

function accessibleName(label: string, count?: number): string {
  if (count === undefined) return `${label} products`;
  return `${label} ${count} ${count === 1 ? "product" : "products"}`;
}

type FilterPillsProps<T extends string> = {
  label: string;
  options: FilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** Toggle buttons with aria-pressed; one is always selected. */
export function FilterPills<T extends string>({
  label,
  options,
  value,
  onChange,
}: FilterPillsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            // Explicit name, because engines join the label and count spans differently. It must
            // start with the visible text ("Speakers 2"), so voice control users can say it (WCAG 2.5.3).
            aria-label={accessibleName(option.label, option.count)}
            onClick={() => onChange(option.id)}
            className={`inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              selected
                ? "border-primary bg-primary text-on-primary"
                : "border-border bg-card text-foreground hover:border-input-border hover:bg-muted"
            }`}
          >
            {option.label}
            {option.count !== undefined && (
              <>
                {" "}
                <span
                  className={`tabular-nums ${selected ? "text-on-primary/70" : "text-muted-foreground"}`}
                >
                  {option.count}
                </span>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
