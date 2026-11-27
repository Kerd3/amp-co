import { describe, expect, it } from "vitest";
import { getProductById } from "@/data/products";
import {
  addToCart,
  cartCount,
  priceCart,
  qualifiesForBundle,
  reconcileCart,
  removeLine,
  setLineQuantity,
} from "./cart";
import type { CartItem, Product } from "./types";

const line = (productId: string, color: string, quantity = 1): CartItem => ({
  productId,
  color,
  quantity,
});

describe("addToCart", () => {
  it("adds a new line", () => {
    const result = addToCart([], line("hp-studio", "Black", 2), 24);
    expect(result).toEqual({ items: [line("hp-studio", "Black", 2)], added: 2, capped: false });
  });

  it("raises the quantity for the same product and colour instead of adding a line", () => {
    const first = addToCart([], line("hp-studio", "Black"), 24).items;
    const second = addToCart(first, line("hp-studio", "Black", 2), 24);
    expect(second.items).toEqual([line("hp-studio", "Black", 3)]);
  });

  it("keeps different colours on separate lines", () => {
    const items = addToCart([line("hp-studio", "Black")], line("hp-studio", "White"), 15).items;
    expect(items).toHaveLength(2);
  });

  it("never goes above stock and says so", () => {
    const first = addToCart([], line("hp-studio", "Blue", 2), 3).items;
    const second = addToCart(first, line("hp-studio", "Blue", 2), 3);
    expect(second.items).toEqual([line("hp-studio", "Blue", 3)]);
    expect(second.added).toBe(1);
    expect(second.capped).toBe(true);
    const third = addToCart(second.items, line("hp-studio", "Blue"), 3);
    expect(third.added).toBe(0);
    expect(third.capped).toBe(true);
  });

  it("adds nothing for a sold-out colour", () => {
    expect(addToCart([], line("wr-band", "Black"), 0)).toEqual({
      items: [],
      added: 0,
      capped: true,
    });
  });
});

describe("setLineQuantity, removeLine and cartCount", () => {
  const items = [line("hp-studio", "Black", 2), line("ac-cable", "Black", 1)];

  it("clamps quantity between 1 and stock", () => {
    expect(setLineQuantity(items, items[0], 30, 24)[0].quantity).toBe(24);
    expect(setLineQuantity(items, items[0], 0, 24)[0].quantity).toBe(1);
    expect(setLineQuantity(items, items[0], Number.NaN, 24)[0].quantity).toBe(1);
    expect(setLineQuantity(items, items[0], 5, 24)[1]).toEqual(items[1]);
  });

  it("removes one line", () => {
    expect(removeLine(items, items[0])).toEqual([items[1]]);
  });

  it("counts every unit", () => {
    expect(cartCount(items)).toBe(3);
    expect(cartCount([])).toBe(0);
  });
});

describe("reconcileCart", () => {
  it("drops removed products and colours, lowers quantities above stock, keeps sold-out lines", () => {
    const result = reconcileCart(
      [
        line("gone", "Black"),
        line("hp-studio", "Purple"),
        line("hp-studio", "Blue", 9),
        line("wr-band", "Black", 2),
        line("ac-cable", "Black", 4),
      ],
      getProductById,
    );
    expect(result.items).toEqual([
      line("hp-studio", "Blue", 3),
      line("wr-band", "Black", 2),
      line("ac-cable", "Black", 4),
    ]);
    expect(result.notices).toEqual([
      "An item in your cart is no longer sold, so we removed it.",
      "An item in your cart is no longer sold, so we removed it.",
      "Only 3 of Studio ANC Headphones (Blue) left, so we lowered the quantity.",
    ]);
  });

  it("leaves a valid cart alone", () => {
    const items = [line("sp-mini", "White", 2)];
    expect(reconcileCart(items, getProductById)).toEqual({ items, notices: [] });
  });
});

describe("qualifiesForBundle", () => {
  it.each([
    [["headphones", "speakers"], true],
    [["earbuds", "speakers", "accessories"], true],
    [["headphones"], false],
    [["speakers"], false],
    [["headphones", "earbuds"], false],
    [[], false],
  ] as const)("%j -> %s", (categories, expected) => {
    expect(qualifiesForBundle(categories)).toBe(expected);
  });
});

describe("priceCart", () => {
  it("charges shipping below the free-shipping threshold", () => {
    const totals = priceCart([line("ac-cable", "Black")], getProductById, "USD");
    expect(totals).toMatchObject({
      subtotal: 600,
      discount: 0,
      shipping: 500,
      total: 1100,
      freeShippingRemaining: 4400,
      bundleApplied: false,
    });
  });

  it("ships free at or above the threshold", () => {
    const totals = priceCart([line("hp-studio", "Black")], getProductById, "USD");
    expect(totals).toMatchObject({
      subtotal: 8900,
      shipping: 0,
      total: 8900,
      freeShippingRemaining: 0,
    });
  });

  it.each([
    ["GBP", 4000],
    ["EUR", 4500],
  ] as const)("ships free at exactly the %s threshold", (currency, threshold) => {
    const totals = priceCart(
      [line("eb-basic", "White"), line("ac-charger", "White")],
      getProductById,
      currency,
    );
    expect(totals.subtotal).toBe(threshold);
    expect(totals.shipping).toBe(0);
  });

  it("takes 10% off for headphones plus a speaker, rounded to a whole unit", () => {
    const totals = priceCart(
      [line("hp-studio", "Black"), line("sp-mini", "Black")],
      getProductById,
      "USD",
    );
    // $89 + $18 = $107; 10% is $10.70, rounded to $11.
    expect(totals).toMatchObject({
      subtotal: 10700,
      discount: 1100,
      shipping: 0,
      total: 9600,
      bundleApplied: true,
    });
  });

  it("applies the bundle and shipping together in PHP", () => {
    const totals = priceCart(
      [line("eb-basic", "Blue"), line("sp-mini", "Blue")],
      getProductById,
      "PHP",
    );
    // ₱1,499 + ₱999 = ₱2,498 (just under ₱2,500); 10% = ₱249.80 -> ₱250; shipping ₱150.
    expect(totals).toMatchObject({
      subtotal: 249800,
      discount: 25000,
      shipping: 15000,
      total: 239800,
      freeShippingRemaining: 200,
    });
  });

  it("multiplies by quantity and keeps every amount a whole unit", () => {
    const totals = priceCart([line("sp-tower", "Blue", 3)], getProductById, "EUR");
    expect(totals.subtotal).toBe(17700);
    for (const amount of [totals.subtotal, totals.discount, totals.shipping, totals.total]) {
      expect(amount % 100).toBe(0);
    }
  });

  it("lists sold-out lines without charging them", () => {
    const totals = priceCart(
      [line("wr-band", "Black"), line("ac-cable", "Black")],
      getProductById,
      "USD",
    );
    expect(totals.lines.map((l) => [l.product.id, l.available])).toEqual([
      ["wr-band", false],
      ["ac-cable", true],
    ]);
    expect(totals.subtotal).toBe(600);
    expect(totals.hasUnavailable).toBe(true);
  });

  it("does not count a sold-out item toward the bundle", () => {
    const soldOutSpeaker: Product = {
      ...getProductById("sp-mini")!,
      colors: getProductById("sp-mini")!.colors.map((c) => ({ ...c, stock: 0 })),
    };
    const lookup = (id: string) => (id === "sp-mini" ? soldOutSpeaker : getProductById(id));
    const totals = priceCart([line("hp-studio", "Black"), line("sp-mini", "Black")], lookup, "USD");
    expect(totals.bundleApplied).toBe(false);
  });

  it("has nothing to pay for an empty cart", () => {
    expect(priceCart([], getProductById, "USD")).toMatchObject({
      subtotal: 0,
      shipping: 0,
      total: 0,
      isEmpty: true,
      freeShippingRemaining: 0,
    });
  });

  it("ignores client-side price data entirely", () => {
    const tampered = [{ ...line("hp-studio", "Black"), price: 1 } as CartItem];
    expect(priceCart(tampered, getProductById, "USD").subtotal).toBe(8900);
  });
});
