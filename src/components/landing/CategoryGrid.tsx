import Link from "next/link";
import { ProductImage } from "@/components/products/ProductImage";
import type { Category } from "@/lib/types";
import { SectionHeader } from "./SectionHeader";

export type CategoryTile = {
  id: Category;
  name: string;
  count: number;
  image: string | null;
};

export function CategoryGrid({ categories }: { categories: CategoryTile[] }) {
  return (
    <section aria-labelledby="categories-heading" className="mx-auto w-full max-w-7xl px-4 py-16">
      <SectionHeader id="categories-heading" title="Shop by category" />
      <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {categories.map((category) => (
          <li key={category.id} className="group relative">
            <div className="relative aspect-square overflow-hidden rounded-lg bg-surface">
              <ProductImage
                src={category.image}
                alt=""
                label={category.name}
                sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                className="transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <Link
              href={`/shop?category=${category.id}`}
              className="mt-3 flex flex-col rounded-sm font-medium text-foreground decoration-1 underline-offset-4 group-hover:underline after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ring"
            >
              {category.name}
              <span aria-hidden="true" className="text-sm font-normal text-muted-foreground">
                {category.count} {category.count === 1 ? "product" : "products"}
              </span>
              <span className="sr-only">
                , {category.count} {category.count === 1 ? "product" : "products"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
