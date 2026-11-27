import type { Product } from "@/lib/types";

export function SpecsTable({ specs }: { specs: Product["specs"] }) {
  return (
    <dl className="divide-y divide-border rounded-lg border border-border bg-card">
      {specs.map((spec) => (
        <div key={spec.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[12rem_1fr] sm:gap-4">
          <dt className="text-sm font-medium text-muted-foreground">{spec.label}</dt>
          <dd className="text-sm text-foreground">{spec.value}</dd>
        </div>
      ))}
    </dl>
  );
}
