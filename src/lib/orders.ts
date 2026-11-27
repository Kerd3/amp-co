/**
 * Order creation, shared by every order store. The browser sends only what
 * the shopper chose (product, colour, quantity, currency) plus the form;
 * every price and total is recalculated here from the catalog.
 */
import { z } from "zod";
import { getProductById } from "@/data/products";
import { priceCart } from "./cart";
import { CURRENCIES } from "./money";
import type { CartItem, Order, Product } from "./types";
import { HONEYPOT_FIELD, cartItemsSchema, checkoutSchema } from "./validation";

export type NewOrder = Omit<Order, "id" | "createdAt" | "status"> & { idempotencyKey: string };

/** An order as stored, with the private token that unlocks its confirmation page. */
export type StoredOrder = Order & { viewToken: string };

/**
 * Thrown by an order store when its stock (the authority at checkout) cannot
 * cover a line, for example because another shopper bought the last unit.
 */
export class OutOfStockError extends Error {
  constructor(
    readonly productId: string,
    readonly color: string,
  ) {
    super(`Not enough stock for ${productId} (${color})`);
    this.name = "OutOfStockError";
  }
}

export type OrderStore = {
  /**
   * Saves an order and returns its id and private view token. Saving the same
   * idempotency key twice returns the first order instead of creating a second.
   * Stock is reduced in the same step; throws OutOfStockError when it runs out.
   */
  insert(order: NewOrder): Promise<{ id: string; viewToken: string; created: boolean }>;
  get(id: string): Promise<StoredOrder | null>;
};

export type PlaceOrderResult =
  | { ok: true; orderId: string; viewToken: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export const placeOrderInputSchema = z.object({
  /** Raw form values; validated again with the same schema the browser used. */
  checkout: z.unknown(),
  items: cartItemsSchema.min(1),
  currency: z.enum(CURRENCIES),
  idempotencyKey: z.uuid(),
});

export const ORDER_ERRORS = {
  badRequest: "Something went wrong with your order. Refresh the page and try again.",
  invalidDetails: "Some of your details need another look. Check the form and try again.",
  storeFailed: "We couldn't place your order right now. Please try again in a moment.",
  tooManyAttempts:
    "Too many order attempts from your connection. Please wait a few minutes and try again.",
} as const;

type Lookup = (productId: string) => Product | undefined;

/** Adds up repeated lines for the same product and colour. */
function mergeLines(items: readonly CartItem[]): CartItem[] {
  const merged = new Map<string, CartItem>();
  for (const item of items) {
    const key = `${item.productId}:${item.color}`;
    const existing = merged.get(key);
    merged.set(key, existing ? { ...existing, quantity: existing.quantity + item.quantity } : item);
  }
  return [...merged.values()];
}

/** Returns a message for the first line the catalog cannot fill, or null. */
function stockProblem(items: readonly CartItem[], lookup: Lookup): string | null {
  for (const item of items) {
    const product = lookup(item.productId);
    const color = product?.colors.find((c) => c.name === item.color);
    if (!product || !color) return "An item in your cart is no longer sold. Review your cart.";
    if (color.stock === 0) {
      return `${product.name} (${color.name}) is sold out. Remove it from your cart to continue.`;
    }
    if (item.quantity > color.stock) {
      return `Only ${color.stock} of ${product.name} (${color.name}) left. Lower the quantity to continue.`;
    }
  }
  return null;
}

export async function createOrder(
  input: unknown,
  store: OrderStore,
  lookup: Lookup = getProductById,
): Promise<PlaceOrderResult> {
  const request = placeOrderInputSchema.safeParse(input);
  if (!request.success) return { ok: false, error: ORDER_ERRORS.badRequest };

  // Honeypot: a field people never see. Bots that fill every input fill it too.
  const trap = (request.data.checkout as { [HONEYPOT_FIELD]?: unknown } | null)?.[HONEYPOT_FIELD];
  if (typeof trap === "string" && trap.trim() !== "") {
    return { ok: false, error: ORDER_ERRORS.badRequest };
  }

  const checkout = checkoutSchema.safeParse(request.data.checkout);
  if (!checkout.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of checkout.error.issues) {
      const field = issue.path.join(".");
      fieldErrors[field] ??= issue.message;
    }
    return { ok: false, error: ORDER_ERRORS.invalidDetails, fieldErrors };
  }

  const items = mergeLines(request.data.items);
  const problem = stockProblem(items, lookup);
  if (problem) return { ok: false, error: problem };

  const { currency, idempotencyKey } = request.data;
  const totals = priceCart(items, lookup, currency);

  const order: NewOrder = {
    currency,
    items: totals.lines.map((line) => ({
      productId: line.product.id,
      name: line.product.name,
      color: line.color.name,
      quantity: line.item.quantity,
      unitPrice: line.unitPrice,
    })),
    subtotal: totals.subtotal,
    shipping: totals.shipping,
    discount: totals.discount,
    total: totals.total,
    customer: checkout.data.customer,
    address: checkout.data.address,
    paymentMethod: "COD",
    idempotencyKey,
  };

  try {
    const { id, viewToken } = await store.insert(order);
    return { ok: true, orderId: id, viewToken };
  } catch (error) {
    if (error instanceof OutOfStockError) {
      const product = lookup(error.productId);
      const name = product ? `${product.name} (${error.color})` : "An item in your cart";
      return {
        ok: false,
        error: `${name} just sold out, or there aren't enough left. Update your cart to continue.`,
      };
    }
    console.error("Saving the order failed", error);
    return { ok: false, error: ORDER_ERRORS.storeFailed };
  }
}

/** Formats an order number, for example AMP-2026-000123 (matches the SQL default). */
export function formatOrderNumber(sequence: number, date = new Date()): string {
  return `AMP-${date.getUTCFullYear()}-${String(sequence).padStart(6, "0")}`;
}

/** Link to an order's confirmation page, including its private token. */
export function orderPath(orderId: string, viewToken: string): string {
  return `/order/${encodeURIComponent(orderId)}?token=${encodeURIComponent(viewToken)}`;
}
