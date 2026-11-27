import { CURRENCIES, formatMoney, type Money } from "@/lib/money";

type PriceProps = {
  amount: Money;
  className?: string;
};

/**
 * Shows a catalog price in the shopper's currency. All four values are in
 * the HTML; CSS keyed on <html data-currency> shows only the selected one, so
 * this stays a Server Component and switching currency needs no re-render.
 */
export function Price({ amount, className }: PriceProps) {
  return (
    <span className={className}>
      {CURRENCIES.map((currency) => (
        <span key={currency} data-price-currency={currency}>
          {formatMoney(amount[currency], currency)}
        </span>
      ))}
    </span>
  );
}
