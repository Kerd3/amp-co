import type { Order } from "./types";
import { formatOrderNumber, type NewOrder, type OrderStore } from "./orders";

type MemoryState = { sequence: number; orders: Map<string, Order>; byKey: Map<string, string> };

/**
 * In-memory orders for local development and tests, used only when Supabase
 * is not configured and the app is not running in production. Orders are lost
 * when the dev server restarts.
 */
export function createMemoryOrderStore(
  state: MemoryState = { sequence: 0, orders: new Map(), byKey: new Map() },
): OrderStore & { get(id: string): Order | undefined } {
  return {
    async insert(order: NewOrder) {
      const existing = state.byKey.get(order.idempotencyKey);
      if (existing) return { id: existing, created: false };
      state.sequence += 1;
      const id = formatOrderNumber(state.sequence);
      const { idempotencyKey, ...rest } = order;
      state.orders.set(id, { ...rest, id, createdAt: new Date().toISOString(), status: "pending" });
      state.byKey.set(idempotencyKey, id);
      return { id, created: true };
    },
    get: (id) => state.orders.get(id),
  };
}

const globalForOrders = globalThis as unknown as { __ampDevOrders?: MemoryState };

/** One shared store per dev server process, surviving hot reloads. */
export function devMemoryOrderStore() {
  globalForOrders.__ampDevOrders ??= { sequence: 0, orders: new Map(), byKey: new Map() };
  return createMemoryOrderStore(globalForOrders.__ampDevOrders);
}
