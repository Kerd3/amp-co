/**
 * Cart rules as pure functions. The browser uses them for the cart UI and
 * the server reuses priceCart() to recalculate every order (build step 10),
 * so prices always come from the catalog, never from the client.
 */
import { percentOf, type Currency } from "./money";
import { BUNDLE_DISCOUNT_PERCENT, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "./shop-rules";
import type { CartItem, Category, Product, ProductColor } from "./types";

const sameLine = (a: CartItem, b: Pick<CartItem, "productId" | "color">) =>
  a.productId === b.productId && a.color === b.color;

export type AddResult = {
  items: CartItem[];
  /** Quantity actually added (less than asked when stock runs out). */
  added: number;
  /** True when the line hit the stock limit. */
  capped: boolean;
};

/**
 * Adds a product and colour. The same product and colour again raises the
 * quantity of the existing line instead of adding a new one, never above stock.
 */
export function addToCart(items: readonly CartItem[], item: CartItem, stock: number): AddResult {
  const existing = items.find((line) => sameLine(line, item));
  const current = existing?.quantity ?? 0;
  const wanted = Math.max(0, Math.trunc(item.quantity));
  const next = Math.min(stock, current + wanted);
  const added = Math.max(0, next - current);
  const capped = current + wanted > stock;

  if (added === 0) return { items: [...items], added: 0, capped };
  const updated = existing
    ? items.map((line) => (sameLine(line, item) ? { ...line, quantity: next } : line))
    : [...items, { ...item, quantity: next }];
  return { items: updated, added, capped };
}

/** Sets a line's quantity, clamped to 1..stock. */
export function setLineQuantity(
  items: readonly CartItem[],
  line: Pick<CartItem, "productId" | "color">,
  quantity: number,
  stock: number,
): CartItem[] {
  const clamped = Math.min(Math.max(1, stock), Math.max(1, Math.trunc(quantity) || 1));
  return items.map((item) => (sameLine(item, line) ? { ...item, quantity: clamped } : item));
}

export function removeLine(
  items: readonly CartItem[],
  line: Pick<CartItem, "productId" | "color">,
): CartItem[] {
  return items.filter((item) => !sameLine(item, line));
}

export function cartCount(items: readonly CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

type Lookup = (productId: string) => Product | undefined;

export type ReconcileResult = { items: CartItem[]; notices: string[] };

/**
 * Brings a saved cart in line with the current catalog (spec edge cases):
 * lines for removed products or colours are dropped, and quantities above
 * the current stock drop to the stock limit. Sold-out lines are kept so the
 * cart can show them as "No longer available".
 */
export function reconcileCart(items: readonly CartItem[], getProduct: Lookup): ReconcileResult {
  const notices: string[] = [];
  const kept: CartItem[] = [];

  for (const item of items) {
    const product = getProduct(item.productId);
    const color = product?.colors.find((c) => c.name === item.color);
    if (!product || !color) {
      notices.push("An item in your cart is no longer sold, so we removed it.");
      continue;
    }
    if (color.stock > 0 && item.quantity > color.stock) {
      notices.push(
        `Only ${color.stock} of ${product.name} (${color.name}) left, so we lowered the quantity.`,
      );
      kept.push({ ...item, quantity: color.stock });
      continue;
    }
    kept.push(item);
  }
  return { items: kept, notices };
}

export type PricedLine = {
  item: CartItem;
  product: Product;
  color: ProductColor;
  unitPrice: number;
  lineTotal: number;
  /** False when the colour sold out after it was added. */
  available: boolean;
};

export type CartTotals = {
  lines: PricedLine[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  bundleApplied: boolean;
  /** Amount still needed for free shipping (0 once reached). */
  freeShippingRemaining: number;
  hasUnavailable: boolean;
  isEmpty: boolean;
};

const BUNDLE_AUDIO: readonly Category[] = ["headphones", "earbuds"];

/** True when the cart holds headphones or earbuds plus a speaker. */
export function qualifiesForBundle(categories: readonly Category[]): boolean {
  return (
    categories.some((category) => BUNDLE_AUDIO.includes(category)) &&
    categories.includes("speakers")
  );
}

/**
 * Prices a cart in one currency, from catalog prices only.
 * - Sold-out lines are listed but not charged (checkout is blocked until removed).
 * - Bundle: 10% off the subtotal, rounded to a whole unit.
 * - Shipping is free when the subtotal before the discount reaches the threshold.
 */
export function priceCart(
  items: readonly CartItem[],
  getProduct: Lookup,
  currency: Currency,
): CartTotals {
  const lines: PricedLine[] = [];
  for (const item of items) {
    const product = getProduct(item.productId);
    const color = product?.colors.find((c) => c.name === item.color);
    if (!product || !color) continue;
    const unitPrice = (product.salePrice ?? product.price)[currency];
    lines.push({
      item,
      product,
      color,
      unitPrice,
      lineTotal: unitPrice * item.quantity,
      available: color.stock > 0,
    });
  }

  const charged = lines.filter((line) => line.available);
  const subtotal = charged.reduce((sum, line) => sum + line.lineTotal, 0);
  const bundleApplied = qualifiesForBundle(charged.map((line) => line.product.category));
  const discount = bundleApplied ? percentOf(subtotal, BUNDLE_DISCOUNT_PERCENT) : 0;
  const threshold = FREE_SHIPPING_THRESHOLD[currency];
  const freeShipping = subtotal >= threshold;
  const shipping = charged.length === 0 || freeShipping ? 0 : SHIPPING_FEE[currency];

  return {
    lines,
    subtotal,
    discount,
    shipping,
    total: subtotal - discount + shipping,
    bundleApplied,
    freeShippingRemaining: charged.length === 0 || freeShipping ? 0 : threshold - subtotal,
    hasUnavailable: lines.some((line) => !line.available),
    isEmpty: lines.length === 0,
  };
}
