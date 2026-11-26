import { PRODUCTS } from "@/data/products";
import {
  OutOfStockError,
  formatOrderNumber,
  type NewOrder,
  type OrderStore,
  type StoredOrder,
} from "./orders";

type MemoryState = {
  sequence: number;
  orders: Map<string, StoredOrder>;
  byKey: Map<string, string>;
  /** Stock per "productId:color", like the Supabase stock table. */
  stock: Map<string, number>;
};

const stockKey = (productId: string, color: string) => `${productId}:${color}`;

/** Starting stock from the catalog, the same numbers as supabase/migrations/0003_stock.sql. */
export function catalogStock(): Map<string, number> {
  return new Map(
    PRODUCTS.flatMap((product) =>
      product.colors.map((color) => [stockKey(product.id, color.name), color.stock] as const),
    ),
  );
}

const emptyState = (): MemoryState => ({
  sequence: 0,
  orders: new Map(),
  byKey: new Map(),
  stock: catalogStock(),
});

/**
 * In-memory orders for local development and tests, used only when Supabase
 * is not configured and the app is not running in production. It mirrors the
 * database's place_order(): same key returns the same order, and stock is
 * checked and reduced for every line or not at all. Lost on restart.
 */
export function createMemoryOrderStore(
  state: MemoryState = emptyState(),
  { reduceStock = true }: { reduceStock?: boolean } = {},
): OrderStore {
  return {
    async insert(order: NewOrder) {
      const existingId = state.byKey.get(order.idempotencyKey);
      const existing = existingId ? state.orders.get(existingId) : undefined;
      if (existing) return { id: existing.id, viewToken: existing.viewToken, created: false };

      for (const line of order.items) {
        const available = state.stock.get(stockKey(line.productId, line.color)) ?? 0;
        if (available < line.quantity) throw new OutOfStockError(line.productId, line.color);
      }
      if (reduceStock) {
        for (const line of order.items) {
          const key = stockKey(line.productId, line.color);
          state.stock.set(key, (state.stock.get(key) ?? 0) - line.quantity);
        }
      }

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

/**
 * One shared store per dev server process, surviving hot reloads. It checks stock
 * but does not reduce it, so trying the checkout locally (or running the end-to-end
 * suite again and again) never sells products out. Stock reduction itself is
 * covered by unit tests and enforced by the database in production.
 */
export function devMemoryOrderStore() {
  globalForOrders.__ampDevOrders ??= emptyState();
  return createMemoryOrderStore(globalForOrders.__ampDevOrders, { reduceStock: false });
}
