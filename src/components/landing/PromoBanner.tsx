import { ProductImage } from "@/components/products/ProductImage";
import { ButtonLink } from "@/components/shared/Button";
import { BUNDLE_DISCOUNT_PERCENT } from "@/lib/shop-rules";

/** The bundle offer from the spec: headphones or earbuds plus a speaker. */
export function PromoBanner({ image }: { image: string | null }) {
  return (
    <section aria-labelledby="bundle-heading" className="mx-auto w-full max-w-7xl px-4 py-16">
      <div
        className={`grid overflow-hidden rounded-2xl bg-primary text-on-primary ${image ? "lg:grid-cols-2" : ""}`}
      >
        <div className="flex flex-col items-start p-8 sm:p-12">
          <p className="text-sm font-medium text-on-primary/70">Bundle offer</p>
          <h2
            id="bundle-heading"
            className="mt-3 font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl"
          >
            Save {BUNDLE_DISCOUNT_PERCENT}% when you pair your sound.
          </h2>
          <p className="mt-4 max-w-xl text-on-primary/80">
            Add headphones or earbuds and any speaker to your cart, and {BUNDLE_DISCOUNT_PERCENT}%
            comes off automatically at checkout.
          </p>
          <div className="mt-8 flex w-full flex-col gap-3 min-[420px]:w-auto min-[420px]:flex-row">
            <ButtonLink href="/shop?category=speakers" variant="inverse" size="lg">
              Shop speakers
            </ButtonLink>
            <ButtonLink
              href="/shop?category=headphones"
              size="lg"
              className="border border-on-primary/40 bg-transparent text-on-primary hover:bg-on-primary/10"
            >
              Shop headphones
            </ButtonLink>
          </div>
        </div>
        {image && (
          <div className="relative min-h-64">
            <ProductImage
              src={image}
              alt="Listening to Amp & Co. headphones at home with a Tower Speaker nearby"
              label="Bundle offer"
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
        )}
      </div>
    </section>
  );
}
