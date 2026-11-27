import type { Badge as BadgeType } from "@/lib/types";

export type BadgeVariant = BadgeType | "sold-out";

const STYLES: Record<BadgeVariant, { label: string; className: string }> = {
  new: { label: "New", className: "bg-accent text-on-accent" },
  bestseller: { label: "Bestseller", className: "bg-primary text-on-primary" },
  featured: { label: "Featured", className: "border border-border bg-card text-foreground" },
  "sold-out": { label: "Sold out", className: "bg-muted text-muted-foreground" },
};

export function Badge({ variant, className = "" }: { variant: BadgeVariant; className?: string }) {
  const { label, className: variantClasses } = STYLES[variant];
  return (
    <span
      className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold whitespace-nowrap ${variantClasses} ${className}`}
    >
      {label}
    </span>
  );
}
