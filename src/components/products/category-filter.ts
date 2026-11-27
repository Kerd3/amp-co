import type { FilterOption } from "@/components/shared/FilterPills";
import { CATEGORIES } from "@/data/products";
import type { CategoryFilter } from "@/lib/catalog";
import type { Product } from "@/lib/types";

/** "All" plus one option per category, each with its product count. */
export function categoryFilterOptions(
  products: readonly Product[],
): FilterOption<CategoryFilter>[] {
  return [
    { id: "all", label: "All", count: products.length },
    ...CATEGORIES.map((category) => ({
      id: category.id,
      label: category.name,
      count: products.filter((product) => product.category === category.id).length,
    })),
  ];
}

export function categoryLabel(filter: CategoryFilter): string {
  return filter === "all" ? "All" : (CATEGORIES.find((c) => c.id === filter)?.name ?? "All");
}

/** Screen reader summary for a filtered list, for example "Showing 2 products in Speakers". */
export function resultsSummary(count: number, filter: CategoryFilter): string {
  const label = categoryLabel(filter);
  if (count === 0) return `No products in ${label}`;
  const noun = count === 1 ? "product" : "products";
  return filter === "all" ? `Showing ${count} ${noun}` : `Showing ${count} ${noun} in ${label}`;
}
