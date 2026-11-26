import { describe, expect, it } from "vitest";
import { PRODUCTS, getProductById } from "@/data/products";
import {
  LOW_STOCK_THRESHOLD,
  clampQuantity,
  defaultColor,
  relatedProducts,
  stockLevel,
} from "./product-page";

describe("stockLevel", () => {
  it.each([
    [0, "sold-out"],
    [-1, "sold-out"],
    [1, "low"],
    [LOW_STOCK_THRESHOLD, "low"],
    [LOW_STOCK_THRESHOLD + 1, "in-stock"],
    [120, "in-stock"],
  ] as const)("%i in stock is %s", (stock, level) => {
    expect(stockLevel(stock)).toBe(level);
  });
});

describe("defaultColor", () => {
  it("picks the first colour", () => {
    expect(defaultColor(getProductById("hp-studio")!).name).toBe("Black");
  });

  it("falls back to the first colour when everything is sold out", () => {
    expect(defaultColor(getProductById("wr-band")!).name).toBe("Black");
  });

  it("skips a sold-out first colour", () => {
    const product = {
      ...getProductById("hp-studio")!,
      colors: getProductById("hp-studio")!.colors.map((c, i) => ({
        ...c,
        stock: i === 0 ? 0 : c.stock,
      })),
    };
    expect(defaultColor(product).name).toBe("White");
  });
});

describe("clampQuantity", () => {
  it.each([
    [1, 10, 1],
    [5, 10, 5],
    [11, 10, 10],
    [0, 10, 1],
    [-3, 10, 1],
    [2.7, 10, 2],
    [Number.NaN, 10, 1],
    [Number.POSITIVE_INFINITY, 10, 1],
    [4, 3, 3],
    [2, 0, 1],
  ])("clamps %d with stock %d to %d", (quantity, stock, expected) => {
    expect(clampQuantity(quantity, stock)).toBe(expected);
  });
});

describe("relatedProducts", () => {
  it("shows the other products in the same category first", () => {
    const related = relatedProducts(getProductById("sp-mini")!, PRODUCTS);
    expect(related).toHaveLength(4);
    expect(related[0].id).toBe("sp-tower");
    expect(related.map((p) => p.id)).not.toContain("sp-mini");
  });

  it("fills up with featured products from other categories", () => {
    const related = relatedProducts(getProductById("ac-cable")!, PRODUCTS);
    expect(
      related
        .slice(0, 2)
        .map((p) => p.id)
        .sort(),
    ).toEqual(["ac-charger", "ac-powerbank"]);
    expect(related[2].category).not.toBe("accessories");
  });

  it("respects the limit", () => {
    expect(relatedProducts(getProductById("hp-studio")!, PRODUCTS, 2)).toHaveLength(2);
  });
});
