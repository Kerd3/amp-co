import { formatOrderNumber, type NewOrder, type OrderStore, type StoredOrder } from "./orders";

type MemoryState = {
  sequence: number;
  orders: Map<string, StoredOrder>;
  byKey: Map<string, string>;
};

const emptyState = (): MemoryState => ({ sequence: 0, orders: new Map(), byKey: new Map() });

/**
 * In-memory orders for local development and tests, used only when Supabase
 * is not configured and the app is not running in production. Orders are lost
 * when the dev server restarts.
 */
export function createMemoryOrderStore(state: MemoryState = emptyState()): OrderStore {
  return {
    async insert(order: NewOrder) {
      const existingId = state.byKey.get(order.idempotencyKey);
      const existing = existingId ? state.orders.get(existingId) : undefined;
      if (existing) return { id: existing.id, viewToken: existing.viewToken, created: false };

      state.sequence += 1;
      const id = formatOrderNumber(state.sequence);
      const viewToken = crypto.randomUUID();
      const { idempotencyKey, ...rest } = order;
      state.orders.set(id, {
        ...rest,
        id,
        createdAt: new Date().toISOString(),
        status: "pending",
        viewToken,
      });
      state.byKey.set(idempotencyKey, id);
      return { id, viewToken, created: true };
    },
    async get(id) {
      return state.orders.get(id) ?? null;
    },
  };
}

const globalForOrders = globalThis as unknown as { __ampDevOrders?: MemoryState };

/** One shared store per dev server process, surviving hot reloads. */
export function devMemoryOrderStore() {
  globalForOrders.__ampDevOrders ??= emptyState();
  return createMemoryOrderStore(globalForOrders.__ampDevOrders);
}
