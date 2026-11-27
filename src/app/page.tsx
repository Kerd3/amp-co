import { CategoryGrid } from "@/components/landing/CategoryGrid";
import { FeaturedProducts } from "@/components/landing/FeaturedProducts";
import { Hero } from "@/components/landing/Hero";
import { Newsletter } from "@/components/landing/Newsletter";
import { PromoBanner } from "@/components/landing/PromoBanner";
import { TrustBar } from "@/components/landing/TrustBar";
import { CATEGORIES, PRODUCTS, getProductById } from "@/data/products";
import { featuredOrder } from "@/lib/catalog";
import { HERO_IMAGE, PROMO_IMAGE, categoryImagePath, resolveImage } from "@/lib/public-images";

export default function Home() {
  const heroProduct = getProductById("hp-studio")!;

  const featured = featuredOrder(PRODUCTS).map((product) => ({
    product,
    image: resolveImage(product.colors[0].images[0]),
  }));

  const categories = CATEGORIES.map((category) => ({
    ...category,
    count: PRODUCTS.filter((product) => product.category === category.id).length,
    image: resolveImage(categoryImagePath(category.id)),
  }));

  return (
    <>
      <Hero product={heroProduct} image={resolveImage(HERO_IMAGE)} />
      <TrustBar />
      <CategoryGrid categories={categories} />
      <FeaturedProducts items={featured} />
      <PromoBanner image={resolveImage(PROMO_IMAGE)} />
      <Newsletter />
    </>
  );
}
