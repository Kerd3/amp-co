"use client";

import { useState } from "react";
import { ProductCard, type ProductCardData } from "@/components/products/ProductCard";
import { Button } from "@/components/shared/Button";
import { CATEGORIES } from "@/data/products";
import type { Category } from "@/lib/types";
import { FilterPills, type FilterOption } from "./FilterPills";
import { SectionHeader } from "./SectionHeader";

type Filter = "all" | Category;

/** How many products "All" shows on the landing page; the shop page lists everything. */
export const FEATURED_LIMIT = 8;

/**
 * Featured products with category filters. Filtering happens in the browser
 * with no page reload. `items` arrive already sorted from the server.
 */
export function FeaturedProducts({ items }: { items: ProductCardData[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  const options: FilterOption<Filter>[] = [
    { id: "all", label: "All", count: items.length },
    ...CATEGORIES.map((category) => ({
      id: category.id,
      label: category.name,
      count: items.filter((item) => item.product.category === category.id).length,
    })),
  ];

  const visible =
    filter === "all"
      ? items.slice(0, FEATURED_LIMIT)
      : items.filter((item) => item.product.category === filter);

  const currentLabel = options.find((option) => option.id === filter)?.label ?? "All";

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
        {visible.length === 0
          ? `No products in ${currentLabel}`
          : `Showing ${visible.length} ${visible.length === 1 ? "product" : "products"}${filter === "all" ? "" : ` in ${currentLabel}`}`}
      </p>

      {visible.length > 0 ? (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((item) => (
            <li key={item.product.id} className="flex">
              <ProductCard {...item} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 flex flex-col items-center gap-4 rounded-lg border border-dashed border-input-border bg-card px-6 py-12 text-center">
          <p className="font-medium text-foreground">
            No {currentLabel.toLowerCase()} to show yet.
          </p>
          <p className="text-sm text-muted-foreground">
            Try another category, or see everything we sell.
          </p>
          <Button variant="secondary" onClick={() => setFilter("all")}>
            Show all products
          </Button>
        </div>
      )}
    </section>
  );
}
