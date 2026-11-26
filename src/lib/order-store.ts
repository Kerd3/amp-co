import "server-only";
import type { OrderStore } from "./orders";
import { devMemoryOrderStore } from "./order-store-memory";
import { createSupabaseOrderStore } from "./order-store-supabase";
import type { Order } from "./types";

export type ReadableOrderStore = OrderStore & {
  get(id: string): Order | undefined | null | Promise<Order | undefined | null>;
};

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
export function getOrderStore(): ReadableOrderStore {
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
