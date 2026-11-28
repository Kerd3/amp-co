"use client";

import { useSearchParams } from "next/navigation";
import {
  categoryFilterOptions,
  categoryLabel,
  resultsSummary,
} from "@/components/products/category-filter";
import type { ProductCardData } from "@/components/products/ProductCard";
import { ProductGrid } from "@/components/products/ProductGrid";
import { EmptyResults } from "@/components/shared/EmptyResults";
import { FilterPills } from "@/components/shared/FilterPills";
import { Select } from "@/components/shared/Select";
import {
  SORT_OPTIONS,
  browseProducts,
  isSortId,
  parseShopQuery,
  shopQueryString,
  type ShopQuery,
} from "@/lib/catalog";
import { useCurrencyStore } from "@/lib/currency-store";

/**
 * Shop grid driven by ?category= and ?sort=. Changes go through the native
 * History API, which Next.js syncs with useSearchParams: the grid updates
 * with no reload and no server round trip. A category change adds a history
 * entry (Back returns to the previous filter); a sort change replaces it.
 */
export function ShopBrowser({ items }: { items: ProductCardData[] }) {
  const searchParams = useSearchParams();
  const currency = useCurrencyStore((state) => state.currency);
  const query = parseShopQuery(searchParams);

  const products = items.map((item) => item.product);
  const byId = new Map(items.map((item) => [item.product.id, item]));
  const visible = browseProducts(products, query, currency).map((product) => byId.get(product.id)!);

  const update = (next: Partial<ShopQuery>, mode: "push" | "replace") => {
    const url = `${window.location.pathname}${shopQueryString({ ...query, ...next })}`;
    if (mode === "push") window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
  };

  const heading = query.category === "all" ? "All products" : categoryLabel(query.category);

  return (
    <>
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {heading}
        </h1>
        <p className="mt-2 text-muted-foreground" aria-hidden="true">
          {visible.length} {visible.length === 1 ? "product" : "products"}
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-4 border-b border-border pb-6 lg:flex-row lg:items-end lg:justify-between">
        <FilterPills
          label="Filter by category"
          options={categoryFilterOptions(products)}
          value={query.category}
          onChange={(category) => update({ category }, "push")}
        />
        <div className="w-full sm:w-60 lg:shrink-0">
          <Select
            label="Sort by"
            value={query.sort}
            onChange={(event) => {
              if (isSortId(event.target.value)) update({ sort: event.target.value }, "replace");
            }}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <p role="status" className="sr-only">
        {resultsSummary(visible.length, query.category)}
      </p>

      {visible.length > 0 ? (
        <>
          {/* Keeps the outline h1 > h2 > h3: product names in the cards are h3. */}
          <h2 className="sr-only">Products</h2>
          {/* The first row (up to 4 cards) is on screen when the page opens. */}
          <ProductGrid items={visible} className="mt-8" eagerCount={4} />
        </>
      ) : (
        <EmptyResults
          className="mt-8"
          title={`No ${heading.toLowerCase()} to show yet.`}
          message="Try another category, or see everything we sell."
          actionLabel="Show all products"
          onAction={() => update({ category: "all" }, "push")}
        />
      )}
    </>
  );
}
