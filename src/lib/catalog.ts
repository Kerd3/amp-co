import type { Currency } from "./money";
import type { Category, Product } from "./types";

export const SORT_OPTIONS = [
  { id: "newest", label: "Newest" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "name-asc", label: "Name: A to Z" },
  { id: "in-stock", label: "In stock first" },
] as const;

export type SortId = (typeof SORT_OPTIONS)[number]["id"];

export const DEFAULT_SORT: SortId = "newest";

export function isSortId(value: unknown): value is SortId {
  return SORT_OPTIONS.some((option) => option.id === value);
}

/** The price a shopper pays: the sale price when there is one. */
export function effectivePrice(product: Product, currency: Currency): number {
  return (product.salePrice ?? product.price)[currency];
}

export function hasStock(product: Product): boolean {
  return product.colors.some((color) => color.stock > 0);
}

const byName = (a: Product, b: Product) =>
  a.name.localeCompare(b.name, "en", { sensitivity: "base", numeric: true });

const byNewest = (a: Product, b: Product) => b.addedAt.localeCompare(a.addedAt) || byName(a, b);

/**
 * Returns a new sorted array; the input is not changed. Ties fall back to
 * name A to Z (or newest, for "in stock first") so the order is stable.
 */
export function sortProducts(
  products: readonly Product[],
  sort: SortId,
  currency: Currency,
): Product[] {
  const compare: Record<SortId, (a: Product, b: Product) => number> = {
    newest: byNewest,
    "price-asc": (a, b) =>
      effectivePrice(a, currency) - effectivePrice(b, currency) || byName(a, b),
    "price-desc": (a, b) =>
      effectivePrice(b, currency) - effectivePrice(a, currency) || byName(a, b),
    "name-asc": byName,
    "in-stock": (a, b) => Number(hasStock(b)) - Number(hasStock(a)) || byNewest(a, b),
  };
  return [...products].sort(compare[sort]);
}

/**
 * Order for the landing page's featured products: in-stock products with a
 * badge (featured, bestseller, new) first, then the rest newest first, and
 * sold-out products last.
 */
export function featuredOrder(products: readonly Product[]): Product[] {
  const rank = (p: Product) => (!hasStock(p) ? 2 : p.badge ? 0 : 1);
  return [...products].sort((a, b) => rank(a) - rank(b) || byNewest(a, b));
}

export const CATEGORY_IDS: readonly Category[] = [
  "headphones",
  "earbuds",
  "wearables",
  "speakers",
  "accessories",
];

export function isCategory(value: unknown): value is Category {
  return (CATEGORY_IDS as readonly unknown[]).includes(value);
}

export type CategoryFilter = "all" | Category;

export type ShopQuery = { category: CategoryFilter; sort: SortId };

type ParamsLike = { get(name: string): string | null };

/** Reads /shop?category=&sort= and falls back to the defaults for missing or unknown values. */
export function parseShopQuery(params: ParamsLike): ShopQuery {
  const category = params.get("category");
  const sort = params.get("sort");
  return {
    category: isCategory(category) ? category : "all",
    sort: isSortId(sort) ? sort : DEFAULT_SORT,
  };
}

/** Builds the query string for /shop, leaving out default values ("" when both are defaults). */
export function shopQueryString({ category, sort }: ShopQuery): string {
  const params = new URLSearchParams();
  if (category !== "all") params.set("category", category);
  if (sort !== DEFAULT_SORT) params.set("sort", sort);
  const query = params.toString();
  return query ? `?${query}` : "";
}

/** Filters by category, then sorts. Returns a new array. */
export function browseProducts(
  products: readonly Product[],
  { category, sort }: ShopQuery,
  currency: Currency,
): Product[] {
  const inCategory =
    category === "all" ? products : products.filter((product) => product.category === category);
  return sortProducts(inCategory, sort, currency);
}
