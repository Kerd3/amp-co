import { featuredOrder } from "./catalog";
import type { Product, ProductColor } from "./types";

/** At or below this many left, stock shows as "Only N left". */
export const LOW_STOCK_THRESHOLD = 5;

export type StockLevel = "in-stock" | "low" | "sold-out";

export function stockLevel(stock: number): StockLevel {
  if (stock <= 0) return "sold-out";
  return stock <= LOW_STOCK_THRESHOLD ? "low" : "in-stock";
}

/** The colour selected when the page opens: the first one in stock, else the first. */
export function defaultColor(product: Product): ProductColor {
  return product.colors.find((color) => color.stock > 0) ?? product.colors[0];
}

/** Keeps a quantity a whole number between 1 and the stock (1 when sold out). */
export function clampQuantity(quantity: number, stock: number): number {
  const max = Math.max(1, stock);
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(max, Math.max(1, Math.trunc(quantity)));
}

/** Up to `limit` other products: same category first, then the featured order. */
export function relatedProducts(product: Product, all: readonly Product[], limit = 4): Product[] {
  const others = featuredOrder(all.filter((p) => p.id !== product.id));
  const sameCategory = others.filter((p) => p.category === product.category);
  const rest = others.filter((p) => p.category !== product.category);
  return [...sameCategory, ...rest].slice(0, limit);
}
