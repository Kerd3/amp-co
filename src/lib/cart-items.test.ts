import { describe, expect, it } from "vitest";
import { CART_LIMITS, parseCartItems } from "./cart-items";
import { cartItemsSchema } from "./validation";

const ok = { productId: "hp-studio", color: "Black", quantity: 2 };

describe("parseCartItems", () => {
  it("accepts a well-formed cart and keeps only known fields", () => {
    expect(parseCartItems([{ ...ok, price: 1, injected: "<script>" }])).toEqual([ok]);
    expect(parseCartItems([])).toEqual([]);
  });

  it.each([
    ["not an array", { items: [ok] }],
    ["null", null],
    ["a string", "lots"],
    ["a non-object line", [ok, 5]],
    ["an empty product id", [{ ...ok, productId: "" }]],
    ["a long product id", [{ ...ok, productId: "x".repeat(CART_LIMITS.maxIdLength + 1) }]],
    ["a missing colour", [{ productId: "hp-studio", quantity: 1 }]],
    ["a zero quantity", [{ ...ok, quantity: 0 }]],
    ["a negative quantity", [{ ...ok, quantity: -1 }]],
    ["a fractional quantity", [{ ...ok, quantity: 1.5 }]],
    ["a string quantity", [{ ...ok, quantity: "2" }]],
    ["too large a quantity", [{ ...ok, quantity: CART_LIMITS.maxQuantity + 1 }]],
    ["too many lines", Array.from({ length: CART_LIMITS.maxLines + 1 }, () => ok)],
  ])("rejects %s", (_label, value) => {
    expect(parseCartItems(value)).toBeNull();
  });

  it("merges repeated lines for the same product and colour", () => {
    expect(
      parseCartItems([
        { productId: "sp-mini", color: "Blue", quantity: 1 },
        { productId: "sp-mini", color: "White", quantity: 1 },
        { productId: "sp-mini", color: "Blue", quantity: 2 },
      ]),
    ).toEqual([
      { productId: "sp-mini", color: "Blue", quantity: 3 },
      { productId: "sp-mini", color: "White", quantity: 1 },
    ]);
  });

  it("keeps a merged quantity within the limit", () => {
    const big = { ...ok, quantity: CART_LIMITS.maxQuantity };
    expect(parseCartItems([big, big])).toEqual([{ ...ok, quantity: CART_LIMITS.maxQuantity }]);
  });

  it("agrees with the server's Zod schema", () => {
    const samples: unknown[] = [
      [ok],
      [{ ...ok, quantity: 0 }],
      [{ ...ok, color: "" }],
      [{ ...ok, quantity: 999 }],
      [{ ...ok, quantity: 1000 }],
      Array.from({ length: 50 }, () => ok),
      Array.from({ length: 51 }, () => ok),
    ];
    for (const sample of samples) {
      expect(parseCartItems(sample) !== null).toBe(cartItemsSchema.safeParse(sample).success);
    }
  });
});
