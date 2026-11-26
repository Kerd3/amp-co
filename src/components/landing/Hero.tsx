import { Price } from "@/components/products/Price";
import { ProductImage } from "@/components/products/ProductImage";
import { ButtonLink } from "@/components/shared/Button";
import type { Product } from "@/lib/types";

type HeroProps = {
  /** The hero product (Studio ANC Headphones). */
  product: Product;
  image: string | null;
};

export function Hero({ product, image }: HeroProps) {
  return (
    <section aria-labelledby="hero-heading" className="bg-card">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <div className="flex flex-col items-start">
          <p className="text-sm font-medium text-accent">New from Amp &amp; Co.</p>
          <h1
            id="hero-heading"
            className="mt-3 font-heading text-4xl leading-[1.1] font-bold tracking-tight text-balance text-foreground sm:text-5xl lg:text-6xl"
          >
            Sound that fits your day.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-pretty text-muted-foreground">
            Headphones, earbuds, speakers and everyday tech, designed by Amp &amp; Co. Order today
            and pay with cash when it arrives.
          </p>
          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <ButtonLink href="/shop" size="lg">
              Shop all products
            </ButtonLink>
            <ButtonLink href={`/product/${product.slug}`} size="lg" variant="secondary">
              See {product.name}
            </ButtonLink>
          </div>
        </div>

        <figure className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface">
            <ProductImage
              src={image}
              alt={`${product.name} in ${product.colors[0].name}`}
              label={product.name}
              sizes="(min-width: 1024px) 50vw, 100vw"
              preload
            />
          </div>
          <figcaption className="absolute bottom-4 left-4 flex items-center gap-3 rounded-lg border border-border bg-card/95 px-4 py-3 text-sm shadow-sm backdrop-blur">
            <span className="font-medium text-foreground">{product.name}</span>
            <Price amount={product.price} className="font-semibold text-foreground tabular-nums" />
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
