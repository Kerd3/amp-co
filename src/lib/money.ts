/**
 * Money helpers. Every amount is an integer in the smallest unit of its
 * currency (cents, centavos, pence). Format amounts only with formatMoney.
 */

export const CURRENCIES = ["USD", "PHP", "EUR", "GBP"] as const;

export type Currency = (typeof CURRENCIES)[number];

/** One price per currency, each in the smallest unit. */
export type Money = Record<Currency, number>;

export const DEFAULT_CURRENCY: Currency = "USD";

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: "$",
  PHP: "₱",
  EUR: "€",
  GBP: "£",
};

export const CURRENCY_NAMES: Record<Currency, string> = {
  USD: "US dollar",
  PHP: "Philippine peso",
  EUR: "Euro",
  GBP: "British pound",
};

/** All four supported currencies use 100 minor units per major unit. */
export const MINOR_PER_MAJOR = 100;

const LOCALES: Record<Currency, string> = {
  USD: "en-US",
  PHP: "en-PH",
  EUR: "en-IE",
  GBP: "en-GB",
};

const formatters = new Map<Currency, Intl.NumberFormat>();

function formatterFor(currency: Currency): Intl.NumberFormat {
  let formatter = formatters.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat(LOCALES[currency], {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
    formatters.set(currency, formatter);
  }
  return formatter;
}

export function isCurrency(value: unknown): value is Currency {
  return typeof value === "string" && (CURRENCIES as readonly string[]).includes(value);
}

/** Converts a whole major-unit amount (89) to minor units (8900). */
export function fromMajor(major: number): number {
  if (!Number.isInteger(major)) {
    throw new RangeError(`Expected a whole number of major units, got ${major}`);
  }
  return major * MINOR_PER_MAJOR;
}

/** Builds a Money value from whole major-unit prices, in catalog column order. */
export function money(usd: number, php: number, eur: number, gbp: number): Money {
  return { USD: fromMajor(usd), PHP: fromMajor(php), EUR: fromMajor(eur), GBP: fromMajor(gbp) };
}

/** Rounds a minor-unit amount to the nearest whole major unit (half rounds up). */
export function roundToWholeUnit(minor: number): number {
  return Math.round(minor / MINOR_PER_MAJOR) * MINOR_PER_MAJOR;
}

/**
 * Returns `percent` of a minor-unit amount, rounded to a whole major unit so
 * every displayed price stays a whole number (10% of $151 is $15, not $15.10).
 */
export function percentOf(minor: number, percent: number): number {
  return roundToWholeUnit((minor * percent) / 100);
}

/** Formats a minor-unit amount for display, for example 499900 PHP as "₱4,999". */
export function formatMoney(minor: number, currency: Currency): string {
  if (!Number.isInteger(minor)) {
    throw new RangeError(`Money must be an integer in minor units, got ${minor}`);
  }
  return formatterFor(currency).format(minor / MINOR_PER_MAJOR);
}
