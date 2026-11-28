import { ProductCard, type ProductCardData } from "./ProductCard";

/** Responsive product grid: 2 columns on phones, 3 on tablets, 4 on desktop. */
export function ProductGrid({
  items,
  className = "",
  eagerCount = 0,
}: {
  items: ProductCardData[];
  className?: string;
  /**
   * How many leading cards load their photo immediately. Use it when the grid
   * is near the top of the page, so the first row is not lazy-loaded (it is
   * often the largest element on screen). The rest stay lazy.
   */
  eagerCount?: number;
}) {
  return (
    <ul className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 ${className}`}>
      {items.map((item, index) => (
        <li key={item.product.id} className="flex">
          <ProductCard {...item} loading={index < eagerCount ? "eager" : undefined} />
        </li>
      ))}
    </ul>
  );
}
