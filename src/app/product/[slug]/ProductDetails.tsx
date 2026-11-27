import Link from "next/link";
import { ProductGrid } from "@/components/products/ProductGrid";
import { ProductView } from "@/components/products/ProductView";
import { SpecsTable } from "@/components/products/SpecsTable";
import { CATEGORIES, PRODUCTS } from "@/data/products";
import { relatedProducts } from "@/lib/product-page";
import { resolveImage } from "@/lib/public-images";
import type { Product } from "@/lib/types";

const crumbLink =
  "inline-flex min-h-6 items-center rounded-sm text-muted-foreground underline-offset-4 transition-colors duration-150 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Breadcrumb, buy box, description, specs and related products for one product. */
export function ProductDetails({ product }: { product: Product }) {
  const category = CATEGORIES.find((c) => c.id === product.category)!;
  const images = Object.fromEntries(
    product.colors.map((color) => [color.name, color.images.map((src) => resolveImage(src))]),
  );
  const related = relatedProducts(product, PRODUCTS).map((p) => ({
    product: p,
    image: resolveImage(p.colors[0].images[0]),
  }));

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-6 text-sm">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li>
            <Link href="/shop" className={crumbLink}>
              Shop
            </Link>
          </li>
          <li aria-hidden="true" className="text-muted-foreground">
            /
          </li>
          <li>
            <Link href={`/shop?category=${category.id}`} className={crumbLink}>
              {category.name}
            </Link>
          </li>
          <li aria-hidden="true" className="text-muted-foreground">
            /
          </li>
          <li aria-current="page" className="font-medium text-foreground">
            {product.name}
          </li>
        </ol>
      </nav>

      <ProductView product={product} categoryName={category.name} images={images} />

      <div className="mt-16 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <section aria-labelledby="description-heading">
          <h2 id="description-heading" className="font-heading text-xl font-bold text-foreground">
            Description
          </h2>
          <p className="mt-3 max-w-prose text-pretty text-muted-foreground">
            {product.description}
          </p>
        </section>
        <section aria-labelledby="specs-heading">
          <h2 id="specs-heading" className="font-heading text-xl font-bold text-foreground">
            Specifications
          </h2>
          <div className="mt-3">
            <SpecsTable specs={product.specs} />
          </div>
        </section>
      </div>

      <section aria-labelledby="related-heading" className="mt-16 border-t border-border pt-12">
        <h2
          id="related-heading"
          className="font-heading text-2xl font-bold tracking-tight text-foreground"
        >
          You might also like
        </h2>
        <ProductGrid items={related} className="mt-8" />
      </section>
    </>
  );
}
