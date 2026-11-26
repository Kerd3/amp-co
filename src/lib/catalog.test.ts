import { describe, expect, it } from "vitest";
import { CATEGORIES, PRODUCTS } from "@/data/products";
import {
  CATEGORY_IDS,
  DEFAULT_SORT,
  browseProducts,
  isCategory,
  parseShopQuery,
  shopQueryString,
  SORT_OPTIONS,
  effectivePrice,
  featuredOrder,
  hasStock,
  isSortId,
  sortProducts,
} from "./catalog";
import { money } from "./money";
import type { Product } from "./types";

const ids = (products: Product[]) => products.map((p) => p.id);

function fixture(overrides: Partial<Product> & Pick<Product, "id" | "name">): Product {
  return {
    slug: overrides.id,
    category: "accessories",
    description: "",
    specs: [],
    price: money(10, 500, 10, 10),
    colors: [{ name: "Black", hex: "#111827", stock: 5, images: [] }],
    addedAt: "2026-01-01",
    ...overrides,
  };
}

describe("sortProducts on the catalog", () => {
  it("sorts by newest first", () => {
    expect(ids(sortProducts(PRODUCTS, "newest", "USD"))).toEqual([
      "sp-mini",
      "wr-watch",
      "hp-studio",
      "sp-tower",
      "eb-pro",
      "hp-lite",
      "eb-basic",
      "wr-band",
      "ac-charger",
      "ac-powerbank",
      "ac-cable",
    ]);
  });

  it("sorts by name A to Z, with numbers in numeric order", () => {
    expect(sortProducts(PRODUCTS, "name-asc", "USD").map((p) => p.name)).toEqual([
      "20,000mAh Power Bank",
      "65W GaN Charger",
      "Air Buds Basic",
      "Air Buds Pro (ANC)",
      "Lite On-Ear Headphones",
      "Mini Speaker",
      "Pulse Band",
      "Pulse Smartwatch",
      "Studio ANC Headphones",
      "Tower Speaker (waterproof)",
      "USB-C Braided Cable (1 m)",
    ]);
  });

  it("sorts by price low to high, breaking ties by name", () => {
    expect(ids(sortProducts(PRODUCTS, "price-asc", "USD"))).toEqual([
      "ac-cable",
      "sp-mini",
      "ac-charger",
      "ac-powerbank",
      "eb-basic",
      "wr-band",
      "hp-lite",
      "eb-pro",
      "sp-tower",
      "wr-watch",
      "hp-studio",
    ]);
  });

  it("sorts by price high to low", () => {
    const result = ids(sortProducts(PRODUCTS, "price-desc", "PHP"));
    expect(result[0]).toBe("hp-studio");
    expect(result.at(-1)).toBe("ac-cable");
  });

  it("puts products with stock first, newest first within each group", () => {
    const result = ids(sortProducts(PRODUCTS, "in-stock", "USD"));
    expect(result.at(-1)).toBe("wr-band");
    expect(result.slice(0, -1)).toEqual(
      ids(sortProducts(PRODUCTS, "newest", "USD")).filter((id) => id !== "wr-band"),
    );
  });

  it("does not change the input array", () => {
    const before = ids(PRODUCTS);
    sortProducts(PRODUCTS, "name-asc", "USD");
    expect(ids(PRODUCTS)).toEqual(before);
  });
});

describe("sortProducts edge cases", () => {
  it("uses the selected currency for price sorting", () => {
    const a = fixture({ id: "a", name: "A", price: money(10, 900, 10, 10) });
    const b = fixture({ id: "b", name: "B", price: money(20, 500, 20, 20) });
    expect(ids(sortProducts([a, b], "price-asc", "USD"))).toEqual(["a", "b"]);
    expect(ids(sortProducts([a, b], "price-asc", "PHP"))).toEqual(["b", "a"]);
  });

  it("uses the sale price when there is one", () => {
    const full = fixture({ id: "full", name: "Full", price: money(30, 1500, 30, 30) });
    const sale = fixture({
      id: "sale",
      name: "Sale",
      price: money(50, 2500, 50, 50),
      salePrice: money(20, 1000, 20, 20),
    });
    expect(effectivePrice(sale, "USD")).toBe(2000);
    expect(ids(sortProducts([full, sale], "price-asc", "USD"))).toEqual(["sale", "full"]);
  });

  it("ignores case and accents when sorting by name", () => {
    const products = [
      fixture({ id: "z", name: "zebra" }),
      fixture({ id: "e", name: "Éclair" }),
      fixture({ id: "a", name: "apple" }),
    ];
    expect(ids(sortProducts(products, "name-asc", "USD"))).toEqual(["a", "e", "z"]);
  });

  it("treats a product as in stock when any colour has stock", () => {
    const mixed = fixture({
      id: "mixed",
      name: "Mixed",
      colors: [
        { name: "Black", hex: "#111827", stock: 0, images: [] },
        { name: "White", hex: "#F8FAFC", stock: 1, images: [] },
      ],
    });
    expect(hasStock(mixed)).toBe(true);
  });

  it("handles an empty list", () => {
    expect(sortProducts([], "newest", "USD")).toEqual([]);
  });
});

describe("sort options", () => {
  it("offers newest, both price orders, A to Z and in stock first", () => {
    expect(SORT_OPTIONS.map((o) => o.id)).toEqual([
      "newest",
      "price-asc",
      "price-desc",
      "name-asc",
      "in-stock",
    ]);
    expect(DEFAULT_SORT).toBe("newest");
  });

  it("validates sort ids, for example from a URL query", () => {
    expect(isSortId("name-asc")).toBe(true);
    expect(isSortId("popular")).toBe(false);
    expect(isSortId(undefined)).toBe(false);
  });
});

describe("featuredOrder", () => {
  it("puts badged products first, then newest, with sold-out products last", () => {
    expect(ids(featuredOrder(PRODUCTS))).toEqual([
      "sp-mini",
      "wr-watch",
      "hp-studio",
      "eb-pro",
      "sp-tower",
      "hp-lite",
      "eb-basic",
      "ac-charger",
      "ac-powerbank",
      "ac-cable",
      "wr-band",
    ]);
  });

  it("does not lift a sold-out product just because it has a badge", () => {
    const soldOutNew = fixture({
      id: "sold-new",
      name: "Sold New",
      badge: "new",
      colors: [{ name: "Black", hex: "#111827", stock: 0, images: [] }],
    });
    const plain = fixture({ id: "plain", name: "Plain" });
    expect(ids(featuredOrder([soldOutNew, plain]))).toEqual(["plain", "sold-new"]);
  });
});

describe("shop query", () => {
  const params = (query: string) => new URLSearchParams(query);

  it("keeps CATEGORY_IDS in step with the catalog categories", () => {
    expect([...CATEGORY_IDS]).toEqual(CATEGORIES.map((c) => c.id));
  });

  it("defaults to all products, newest first", () => {
    expect(parseShopQuery(params(""))).toEqual({ category: "all", sort: "newest" });
  });

  it("reads a valid category and sort", () => {
    expect(parseShopQuery(params("category=speakers&sort=price-desc"))).toEqual({
      category: "speakers",
      sort: "price-desc",
    });
  });

  it.each(["category=laptops", "category=Speakers", "sort=popular", "category=&sort="])(
    "ignores unknown values in %s",
    (query) => {
      const result = parseShopQuery(params(query));
      expect(isCategory(result.category) || result.category === "all").toBe(true);
      expect(isSortId(result.sort)).toBe(true);
    },
  );

  it("builds a short query string, leaving out defaults", () => {
    expect(shopQueryString({ category: "all", sort: "newest" })).toBe("");
    expect(shopQueryString({ category: "earbuds", sort: "newest" })).toBe("?category=earbuds");
    expect(shopQueryString({ category: "all", sort: "name-asc" })).toBe("?sort=name-asc");
    expect(shopQueryString({ category: "earbuds", sort: "price-asc" })).toBe(
      "?category=earbuds&sort=price-asc",
    );
  });

  it("round-trips through the URL", () => {
    const query = { category: "wearables", sort: "in-stock" } as const;
    expect(parseShopQuery(params(shopQueryString(query)))).toEqual(query);
  });

  it("filters by category and then sorts", () => {
    expect(
      ids(browseProducts(PRODUCTS, { category: "accessories", sort: "price-asc" }, "USD")),
    ).toEqual(["ac-cable", "ac-charger", "ac-powerbank"]);
    expect(browseProducts(PRODUCTS, { category: "all", sort: "newest" }, "USD")).toHaveLength(11);
  });
});
