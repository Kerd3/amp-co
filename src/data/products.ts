import { money } from "@/lib/money";
import type { Category, Product, ProductColor } from "@/lib/types";

/** The three views generated for every colour (see docs/IMAGE-PROMPTS.md). */
export const IMAGE_VIEWS = ["front", "angle", "detail"] as const;

const COLORS = {
  black: { name: "Black", hex: "#111827" },
  white: { name: "White", hex: "#F8FAFC" },
  blue: { name: "Blue", hex: "#2563EB" },
  silver: { name: "Silver", hex: "#CBD5E1" },
} as const;

type ColorKey = keyof typeof COLORS;

export function productImagePath(productId: string, colorName: string, view: string): string {
  return `/images/products/${productId}-${colorName.toLowerCase()}-${view}.webp`;
}

function color(productId: string, key: ColorKey, stock: number): ProductColor {
  const { name, hex } = COLORS[key];
  return {
    name,
    hex,
    stock,
    images: IMAGE_VIEWS.map((view) => productImagePath(productId, name, view)),
  };
}

export const CATEGORIES: { id: Category; name: string }[] = [
  { id: "headphones", name: "Headphones" },
  { id: "earbuds", name: "Earbuds" },
  { id: "wearables", name: "Wearables" },
  { id: "speakers", name: "Speakers" },
  { id: "accessories", name: "Accessories" },
];

/**
 * Sample catalog. Prices are whole numbers per currency, as listed in
 * docs/SPEC.md. Pulse Band is sold out in every colour so that state is
 * covered by tests and the UI.
 */
export const PRODUCTS: Product[] = [
  {
    id: "hp-studio",
    slug: "studio-anc-headphones",
    name: "Studio ANC Headphones",
    category: "headphones",
    description:
      "Over-ear wireless headphones with active noise cancelling, soft memory-foam cushions and all-day battery life. Fold them flat and take the quiet with you.",
    specs: [
      { label: "Noise cancelling", value: "Active (ANC) with transparency mode" },
      { label: "Battery life", value: "Up to 40 hours (ANC off), 30 hours (ANC on)" },
      { label: "Charging", value: "USB-C, 10 minutes for 5 hours of play" },
      { label: "Connectivity", value: "Bluetooth 5.3, multipoint" },
      { label: "Weight", value: "250 g" },
    ],
    price: money(89, 4999, 85, 75),
    colors: [
      color("hp-studio", "black", 24),
      color("hp-studio", "white", 15),
      color("hp-studio", "blue", 3),
    ],
    badge: "featured",
    addedAt: "2026-09-01",
  },
  {
    id: "hp-lite",
    slug: "lite-on-ear-headphones",
    name: "Lite On-Ear Headphones",
    category: "headphones",
    description:
      "Light on-ear wireless headphones for the commute. A slim adjustable headband and fast pairing make them easy to grab and go.",
    specs: [
      { label: "Battery life", value: "Up to 35 hours" },
      { label: "Charging", value: "USB-C" },
      { label: "Connectivity", value: "Bluetooth 5.3" },
      { label: "Weight", value: "160 g" },
    ],
    price: money(45, 2499, 42, 37),
    colors: [color("hp-lite", "black", 30), color("hp-lite", "white", 18)],
    addedAt: "2026-06-15",
  },
  {
    id: "eb-pro",
    slug: "air-buds-pro",
    name: "Air Buds Pro (ANC)",
    category: "earbuds",
    description:
      "True wireless earbuds with active noise cancelling and a pocket-size charging case. Three tip sizes for a secure, comfortable fit.",
    specs: [
      { label: "Noise cancelling", value: "Active (ANC) with transparency mode" },
      { label: "Battery life", value: "8 hours, 32 hours with case" },
      { label: "Water resistance", value: "IPX4" },
      { label: "Connectivity", value: "Bluetooth 5.3" },
    ],
    price: money(55, 2999, 52, 45),
    colors: [color("eb-pro", "black", 40), color("eb-pro", "white", 35)],
    badge: "bestseller",
    addedAt: "2026-07-10",
  },
  {
    id: "eb-basic",
    slug: "air-buds-basic",
    name: "Air Buds Basic",
    category: "earbuds",
    description:
      "Everyday true wireless earbuds with clear sound, simple touch controls and a compact case that slips into any pocket.",
    specs: [
      { label: "Battery life", value: "6 hours, 24 hours with case" },
      { label: "Water resistance", value: "IPX4" },
      { label: "Connectivity", value: "Bluetooth 5.3" },
    ],
    price: money(26, 1499, 25, 22),
    colors: [color("eb-basic", "white", 50), color("eb-basic", "blue", 20)],
    addedAt: "2026-05-20",
  },
  {
    id: "wr-watch",
    slug: "pulse-smartwatch",
    name: "Pulse Smartwatch",
    category: "wearables",
    description:
      "A square smartwatch that tracks heart rate, sleep and workouts, with notifications on your wrist and a week of battery life.",
    specs: [
      { label: "Display", value: '1.8" AMOLED, always-on option' },
      { label: "Battery life", value: "Up to 7 days" },
      { label: "Water resistance", value: "5 ATM" },
      { label: "Sensors", value: "Heart rate, SpO2, accelerometer" },
    ],
    price: money(69, 3999, 65, 57),
    colors: [color("wr-watch", "black", 12), color("wr-watch", "silver", 8)],
    badge: "new",
    addedAt: "2026-10-20",
  },
  {
    id: "wr-band",
    slug: "pulse-band",
    name: "Pulse Band",
    category: "wearables",
    description:
      "A slim fitness band for steps, sleep and heart rate. Light enough to forget you are wearing it, with two weeks of battery life.",
    specs: [
      { label: "Display", value: '1.1" AMOLED' },
      { label: "Battery life", value: "Up to 14 days" },
      { label: "Water resistance", value: "5 ATM" },
    ],
    price: money(26, 1499, 25, 22),
    colors: [color("wr-band", "black", 0), color("wr-band", "blue", 0)],
    addedAt: "2026-04-05",
  },
  {
    id: "sp-tower",
    slug: "tower-speaker",
    name: "Tower Speaker (waterproof)",
    category: "speakers",
    description:
      "A tall waterproof speaker with 360-degree sound and deep bass. Take it to the pool or the beach; it floats and keeps playing.",
    specs: [
      { label: "Output", value: "30 W, 360-degree sound" },
      { label: "Battery life", value: "Up to 20 hours" },
      { label: "Water resistance", value: "IP67" },
      { label: "Connectivity", value: "Bluetooth 5.3, stereo pairing" },
    ],
    price: money(62, 3499, 59, 52),
    colors: [color("sp-tower", "black", 14), color("sp-tower", "blue", 9)],
    addedAt: "2026-08-12",
  },
  {
    id: "sp-mini",
    slug: "mini-speaker",
    name: "Mini Speaker",
    category: "speakers",
    description:
      "A palm-size speaker with surprisingly full sound. Clip it to a bag with the wrist loop and play for half a day.",
    specs: [
      { label: "Output", value: "5 W" },
      { label: "Battery life", value: "Up to 12 hours" },
      { label: "Water resistance", value: "IPX5" },
      { label: "Connectivity", value: "Bluetooth 5.3" },
    ],
    price: money(18, 999, 17, 15),
    colors: [
      color("sp-mini", "black", 45),
      color("sp-mini", "white", 30),
      color("sp-mini", "blue", 25),
    ],
    badge: "new",
    addedAt: "2026-11-01",
  },
  {
    id: "ac-charger",
    slug: "65w-gan-charger",
    name: "65W GaN Charger",
    category: "accessories",
    description:
      "A compact 65 W GaN wall charger with two USB-C ports. Powers a laptop and a phone at once, and the prongs fold away for travel.",
    specs: [
      { label: "Output", value: "65 W max, 2 x USB-C" },
      { label: "Input", value: "100 to 240 V" },
      { label: "Plug", value: "Foldable" },
    ],
    price: money(21, 1199, 20, 18),
    colors: [color("ac-charger", "white", 60)],
    addedAt: "2026-03-18",
  },
  {
    id: "ac-powerbank",
    slug: "20000mah-power-bank",
    name: "20,000mAh Power Bank",
    category: "accessories",
    description:
      "A slim 20,000 mAh power bank that charges a phone four times over. Fast-charge over USB-C and check the level at a glance.",
    specs: [
      { label: "Capacity", value: "20,000 mAh" },
      { label: "Output", value: "22.5 W, USB-C and USB-A" },
      { label: "Recharge", value: "USB-C, about 4 hours" },
    ],
    price: money(26, 1499, 25, 22),
    colors: [color("ac-powerbank", "black", 28), color("ac-powerbank", "white", 16)],
    addedAt: "2026-02-25",
  },
  {
    id: "ac-cable",
    slug: "usb-c-braided-cable",
    name: "USB-C Braided Cable (1 m)",
    category: "accessories",
    description:
      "A tough braided USB-C to USB-C cable, 1 metre long, rated for fast charging and data. Built to survive daily bends and tugs.",
    specs: [
      { label: "Length", value: "1 m" },
      { label: "Power", value: "Up to 60 W" },
      { label: "Data", value: "USB 2.0, 480 Mbps" },
    ],
    price: money(6, 349, 6, 5),
    colors: [color("ac-cable", "black", 120)],
    addedAt: "2026-01-30",
  },
];

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug);
}

export function getProductsByCategory(category: Category): Product[] {
  return PRODUCTS.filter((product) => product.category === category);
}
