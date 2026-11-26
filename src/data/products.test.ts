import { describe, expect, it } from "vitest";
import { CURRENCIES, MINOR_PER_MAJOR } from "@/lib/money";
import {
  CATEGORIES,
  IMAGE_VIEWS,
  PRODUCTS,
  getProductById,
  getProductBySlug,
  getProductsByCategory,
  productImagePath,
} from "./products";
import { hasStock } from "@/lib/catalog";

/** The catalog table from docs/SPEC.md, kept separate so a typo in products.ts fails here. */
const SPEC_CATALOG = [
  ["hp-studio", "headphones", 89, 4999, 85, 75, "featured"],
  ["hp-lite", "headphones", 45, 2499, 42, 37, undefined],
  ["eb-pro", "earbuds", 55, 2999, 52, 45, "bestseller"],
  ["eb-basic", "earbuds", 26, 1499, 25, 22, undefined],
  ["wr-watch", "wearables", 69, 3999, 65, 57, "new"],
  ["wr-band", "wearables", 26, 1499, 25, 22, undefined],
  ["sp-tower", "speakers", 62, 3499, 59, 52, undefined],
  ["sp-mini", "speakers", 18, 999, 17, 15, "new"],
  ["ac-charger", "accessories", 21, 1199, 20, 18, undefined],
  ["ac-powerbank", "accessories", 26, 1499, 25, 22, undefined],
  ["ac-cable", "accessories", 6, 349, 6, 5, undefined],
] as const;

describe("catalog matches the spec", () => {
  it("has 11 products in 5 categories", () => {
    expect(PRODUCTS).toHaveLength(11);
    expect(new Set(PRODUCTS.map((p) => p.category)).size).toBe(5);
    expect(CATEGORIES.map((c) => c.id).sort()).toEqual(
      [...new Set(PRODUCTS.map((p) => p.category))].sort(),
    );
  });

  it.each(SPEC_CATALOG)(
    "%s has the spec category, prices and badge",
    (id, category, usd, php, eur, gbp, badge) => {
      const product = getProductById(id);
      expect(product).toBeDefined();
      expect(product!.category).toBe(category);
      expect(product!.price).toEqual({
        USD: usd * 100,
        PHP: php * 100,
        EUR: eur * 100,
        GBP: gbp * 100,
      });
      expect(product!.badge).toBe(badge);
    },
  );
});

describe("catalog integrity", () => {
  it("has unique ids and slugs", () => {
    expect(new Set(PRODUCTS.map((p) => p.id)).size).toBe(PRODUCTS.length);
    expect(new Set(PRODUCTS.map((p) => p.slug)).size).toBe(PRODUCTS.length);
  });

  it("uses URL-safe slugs", () => {
    for (const p of PRODUCTS) expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("stores every price as a positive whole number of major units, in minor units", () => {
    for (const p of PRODUCTS) {
      for (const currency of CURRENCIES) {
        const amount = p.price[currency];
        expect(Number.isInteger(amount)).toBe(true);
        expect(amount).toBeGreaterThan(0);
        expect(amount % MINOR_PER_MAJOR).toBe(0);
      }
    }
  });

  it("gives each product 1 to 3 colours with unique names", () => {
    for (const p of PRODUCTS) {
      expect(p.colors.length).toBeGreaterThanOrEqual(1);
      expect(p.colors.length).toBeLessThanOrEqual(3);
      expect(new Set(p.colors.map((c) => c.name)).size).toBe(p.colors.length);
    }
  });

  it("stores stock as a non-negative integer per colour", () => {
    for (const p of PRODUCTS) {
      for (const c of p.colors) {
        expect(Number.isInteger(c.stock)).toBe(true);
        expect(c.stock).toBeGreaterThanOrEqual(0);
        expect(c.hex).toMatch(/^#[0-9A-F]{6}$/);
      }
    }
  });

  it("has exactly one sold-out product", () => {
    const soldOut = PRODUCTS.filter((p) => !hasStock(p));
    expect(soldOut.map((p) => p.id)).toEqual(["wr-band"]);
  });

  it("names images as [product-id]-[color]-[view].webp", () => {
    for (const p of PRODUCTS) {
      for (const c of p.colors) {
        expect(c.images).toEqual(
          IMAGE_VIEWS.map(
            (view) => `/images/products/${p.id}-${c.name.toLowerCase()}-${view}.webp`,
          ),
        );
      }
    }
    expect(productImagePath("hp-studio", "Black", "front")).toBe(
      "/images/products/hp-studio-black-front.webp",
    );
  });

  it("has a valid addedAt date for newest sorting", () => {
    for (const p of PRODUCTS) {
      expect(p.addedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(p.addedAt))).toBe(false);
    }
  });
});

describe("lookups", () => {
  it("finds products by id and slug", () => {
    expect(getProductBySlug("studio-anc-headphones")?.id).toBe("hp-studio");
    expect(getProductById("ac-cable")?.slug).toBe("usb-c-braided-cable");
  });

  it("returns undefined for unknown ids and slugs", () => {
    expect(getProductById("nope")).toBeUndefined();
    expect(getProductBySlug("nope")).toBeUndefined();
  });

  it("filters by category", () => {
    expect(getProductsByCategory("speakers").map((p) => p.id)).toEqual(["sp-tower", "sp-mini"]);
  });
});
