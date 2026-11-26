import "server-only";
import { timingSafeEqual } from "node:crypto";
import type { OrderStore } from "./orders";
import { devMemoryOrderStore } from "./order-store-memory";
import { createSupabaseOrderStore } from "./order-store-supabase";
import type { Order } from "./types";

export class OrderStoreNotConfiguredError extends Error {
  constructor() {
    super(
      "Orders are not configured: set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment.",
    );
  }
}

let warned = false;

/**
 * Supabase when both keys are set. Without them, local development falls
 * back to an in-memory store so the full checkout can be tried; production
 * refuses to run without a real database.
 */
export function getOrderStore(): OrderStore {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) return createSupabaseOrderStore(url, key);

  if (process.env.NODE_ENV === "production") throw new OrderStoreNotConfiguredError();

  if (!warned) {
    warned = true;
    console.warn(
      "[orders] Supabase is not configured, so orders are kept in memory and lost on restart. See .env.example.",
    );
  }
  return devMemoryOrderStore();
}

/** Compares tokens in constant time so their length and content cannot be probed by timing. */
export function tokensMatch(expected: string, given: string): boolean {
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Loads an order for its confirmation page. Order numbers are easy to guess,
 * so the private view token from the confirmation link must match too. A wrong
 * token looks exactly like a missing order.
 */
export async function getOrderForView(
  id: string,
  token: string,
  store: OrderStore = getOrderStore(),
): Promise<Order | null> {
  if (!id || !token) return null;
  const stored = await store.get(id);
  if (!stored || !tokensMatch(stored.viewToken, token)) return null;
  const { viewToken: _hidden, ...order } = stored;
  void _hidden;
  return order;
}
