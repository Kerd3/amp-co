import { describe, expect, it } from "vitest";
import {
  CURRENCIES,
  DEFAULT_CURRENCY,
  formatMoney,
  fromMajor,
  isCurrency,
  money,
  percentOf,
  roundToWholeUnit,
} from "./money";

describe("formatMoney", () => {
  it.each([
    [8900, "USD", "$89"],
    [499900, "PHP", "₱4,999"],
    [8500, "EUR", "€85"],
    [7500, "GBP", "£75"],
  ] as const)("formats %i %s as %s", (minor, currency, expected) => {
    expect(formatMoney(minor, currency)).toBe(expected);
  });

  it("shows a thousands separator for large amounts", () => {
    expect(formatMoney(1234500, "USD")).toBe("$12,345");
    expect(formatMoney(1234500, "PHP")).toBe("₱12,345");
  });

  it("formats zero and negative amounts", () => {
    expect(formatMoney(0, "USD")).toBe("$0");
    expect(formatMoney(-1500, "GBP")).toBe("-£15");
  });

  it("never shows decimals", () => {
    for (const currency of CURRENCIES) {
      expect(formatMoney(8900, currency)).not.toMatch(/[.,]\d{2}$/);
    }
  });

  it("rejects amounts that are not whole minor units", () => {
    expect(() => formatMoney(89.5, "USD")).toThrow(RangeError);
  });
});

describe("fromMajor and money", () => {
  it("converts major units to minor units", () => {
    expect(fromMajor(89)).toBe(8900);
    expect(fromMajor(0)).toBe(0);
  });

  it("rejects fractional major units", () => {
    expect(() => fromMajor(88.73)).toThrow(RangeError);
  });

  it("builds a Money value in catalog column order", () => {
    expect(money(89, 4999, 85, 75)).toEqual({ USD: 8900, PHP: 499900, EUR: 8500, GBP: 7500 });
  });
});

describe("percentOf and roundToWholeUnit", () => {
  it("rounds to a whole major unit", () => {
    expect(roundToWholeUnit(1510)).toBe(1500);
    expect(roundToWholeUnit(1550)).toBe(1600);
  });

  it("takes a percentage and keeps whole units", () => {
    expect(percentOf(15100, 10)).toBe(1500);
    expect(percentOf(849800, 10)).toBe(85000);
    expect(percentOf(0, 10)).toBe(0);
  });
});

describe("isCurrency", () => {
  it("accepts the four supported currencies", () => {
    for (const currency of CURRENCIES) expect(isCurrency(currency)).toBe(true);
  });

  it("rejects anything else", () => {
    for (const value of ["usd", "JPY", "", null, undefined, 1, {}]) {
      expect(isCurrency(value)).toBe(false);
    }
  });

  it("defaults to USD", () => {
    expect(DEFAULT_CURRENCY).toBe("USD");
  });
});
