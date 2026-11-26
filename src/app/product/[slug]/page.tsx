import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS, getProductBySlug } from "@/data/products";
import { ProductDetails } from "./ProductDetails";

/**
 * Opts out of Next 16 instant-navigation validation on purpose. Reading the
 * slug inside Suspense would make navigation instant, but notFound() would
 * then run after streaming starts and unknown products would answer 200
 * instead of 404. All real product pages are prerendered below, so
 * navigating to them stays fast.
 */
export const instant = false;

/** Prerenders all 11 product pages at build time. Unknown slugs fall through to notFound(). */
export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/product/[slug]">): Promise<Metadata> {
  const product = getProductBySlug((await params).slug);
  if (!product) return { title: "Product not found" };
  return { title: product.name, description: product.description };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const product = getProductBySlug((await params).slug);
  if (!product) notFound();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:py-10">
      <ProductDetails product={product} />
    </div>
  );
}
