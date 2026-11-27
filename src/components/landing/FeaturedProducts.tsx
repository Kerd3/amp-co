"use client";

import { useState } from "react";
import {
  categoryFilterOptions,
  categoryLabel,
  resultsSummary,
} from "@/components/products/category-filter";
import type { ProductCardData } from "@/components/products/ProductCard";
import { ProductGrid } from "@/components/products/ProductGrid";
import { EmptyResults } from "@/components/shared/EmptyResults";
import { FilterPills } from "@/components/shared/FilterPills";
import type { CategoryFilter } from "@/lib/catalog";
import { SectionHeader } from "./SectionHeader";

/** How many products "All" shows on the landing page; the shop page lists everything. */
export const FEATURED_LIMIT = 8;

/**
 * Featured products with category filters. Filtering happens in the browser
 * with no page reload. `items` arrive already sorted from the server.
 */
export function FeaturedProducts({ items }: { items: ProductCardData[] }) {
  const [filter, setFilter] = useState<CategoryFilter>("all");

  // "All" shows a curated selection (FEATURED_LIMIT), so it carries no count; the
  // category pills show their full counts, since each category shows every product.
  const options = categoryFilterOptions(items.map((item) => item.product)).map((option) =>
    option.id === "all" ? { ...option, count: undefined } : option,
  );
  const visible =
    filter === "all"
      ? items.slice(0, FEATURED_LIMIT)
      : items.filter((item) => item.product.category === filter);

  return (
    <section aria-labelledby="featured-heading" className="mx-auto w-full max-w-7xl px-4 py-16">
      <SectionHeader
        id="featured-heading"
        title="Featured products"
        description="Our newest gear and best sellers."
        link={{ href: "/shop", label: "View all products" }}
      />

      <div className="mt-6">
        <FilterPills
          label="Filter by category"
          options={options}
          value={filter}
          onChange={setFilter}
        />
      </div>

      <p role="status" className="sr-only">
        {resultsSummary(visible.length, filter)}
      </p>

      {visible.length > 0 ? (
        <ProductGrid items={visible} className="mt-8" />
      ) : (
        <EmptyResults
          className="mt-8"
          title={`No ${categoryLabel(filter).toLowerCase()} to show yet.`}
          message="Try another category, or see everything we sell."
          actionLabel="Show all products"
          onAction={() => setFilter("all")}
        />
      )}
    </section>
  );
}
