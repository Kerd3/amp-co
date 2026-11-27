import { CATEGORIES } from "@/data/products";

export const SHOP_LINKS: { href: string; label: string }[] = [
  { href: "/shop", label: "Shop all" },
  ...CATEGORIES.map((category) => ({
    href: `/shop?category=${category.id}`,
    label: category.name,
  })),
];
