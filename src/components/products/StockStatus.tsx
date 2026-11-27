import { AlertCircleIcon, CheckCircleIcon, XIcon } from "@/components/shared/icons";
import { stockLevel } from "@/lib/product-page";

/** Stock as icon plus text (never colour alone). */
export function StockStatus({ stock }: { stock: number }) {
  const level = stockLevel(stock);

  if (level === "sold-out") {
    return (
      <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <XIcon className="size-4" />
        Sold out
      </p>
    );
  }

  if (level === "low") {
    return (
      <p className="flex items-center gap-2 text-sm font-medium text-foreground">
        <AlertCircleIcon className="size-4 text-accent" />
        Only {stock} left
      </p>
    );
  }

  return (
    <p className="flex items-center gap-2 text-sm font-medium text-success">
      <CheckCircleIcon className="size-4" />
      In stock
    </p>
  );
}
