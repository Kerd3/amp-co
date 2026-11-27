import { ProductCard, type ProductCardData } from "./ProductCard";

/** Responsive product grid: 2 columns on phones, 3 on tablets, 4 on desktop. */
export function ProductGrid({
  items,
  className = "",
}: {
  items: ProductCardData[];
  className?: string;
}) {
  return (
    <ul className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 ${className}`}>
      {items.map((item) => (
        <li key={item.product.id} className="flex">
          <ProductCard {...item} />
        </li>
      ))}
    </ul>
  );
}
