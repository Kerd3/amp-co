import type { CartItem } from "./types";

/** Limits for a saved cart; shared by the browser check below and the server's Zod schema. */
export const CART_LIMITS = {
  maxLines: 50,
  maxIdLength: 64,
  maxColorLength: 32,
  maxQuantity: 999,
} as const;

const isText = (value: unknown, max: number): value is string =>
  typeof value === "string" && value.length >= 1 && value.length <= max;

/**
 * Checks a cart read from localStorage. Returns the items when every line is
 * well formed, otherwise null (the cart is then treated as tampered and reset).
 * Written by hand so every page avoids loading a schema library for this.
 */
export function parseCartItems(value: unknown): CartItem[] | null {
  if (!Array.isArray(value) || value.length > CART_LIMITS.maxLines) return null;
  const items: CartItem[] = [];
  for (const line of value) {
    if (typeof line !== "object" || line === null) return null;
    const { productId, color, quantity } = line as Record<string, unknown>;
    if (!isText(productId, CART_LIMITS.maxIdLength)) return null;
    if (!isText(color, CART_LIMITS.maxColorLength)) return null;
    if (
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > CART_LIMITS.maxQuantity
    ) {
      return null;
    }
    // Copy only the known fields, so anything extra a tamperer added is dropped. The same
    // product and colour twice becomes one line (as the cart itself would store it).
    const existing = items.find((item) => item.productId === productId && item.color === color);
    if (existing) {
      existing.quantity = Math.min(CART_LIMITS.maxQuantity, existing.quantity + quantity);
    } else {
      items.push({ productId, color, quantity });
    }
  }
  return items;
}
