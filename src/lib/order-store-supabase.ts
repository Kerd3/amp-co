import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { NewOrder, OrderStore } from "./orders";
import type { Order } from "./types";

/** Postgres error code for a unique constraint violation. */
const UNIQUE_VIOLATION = "23505";

type OrderRow = {
  id: string;
  created_at: string;
  currency: Order["currency"];
  items: Order["items"];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  customer: Order["customer"];
  address: Order["address"];
  payment_method: "COD";
  status: Order["status"];
  idempotency_key: string;
};

export function toRow(order: NewOrder): Omit<OrderRow, "id" | "created_at" | "status"> {
  return {
    currency: order.currency,
    items: order.items,
    subtotal: order.subtotal,
    shipping: order.shipping,
    discount: order.discount,
    total: order.total,
    customer: order.customer,
    address: order.address,
    payment_method: order.paymentMethod,
    idempotency_key: order.idempotencyKey,
  };
}

export function fromRow(row: OrderRow): Order {
  return {
    id: row.id,
    createdAt: row.created_at,
    currency: row.currency,
    items: row.items,
    subtotal: row.subtotal,
    shipping: row.shipping,
    discount: row.discount,
    total: row.total,
    customer: row.customer,
    address: row.address,
    paymentMethod: row.payment_method,
    status: row.status,
  };
}

/**
 * Orders in Supabase, using the service role key. That key bypasses Row Level
 * Security, so this module must only ever run on the server ("server-only").
 */
export function createSupabaseOrderStore(url: string, serviceRoleKey: string) {
  const supabase = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const store: OrderStore & { get(id: string): Promise<Order | null> } = {
    async insert(order) {
      const { data, error } = await supabase
        .from("orders")
        .insert(toRow(order))
        .select("id")
        .single<{ id: string }>();

      if (!error) return { id: data.id, created: true };

      // Same checkout submitted twice: return the order that already exists.
      if (error.code === UNIQUE_VIOLATION) {
        const existing = await supabase
          .from("orders")
          .select("id")
          .eq("idempotency_key", order.idempotencyKey)
          .single<{ id: string }>();
        if (!existing.error) return { id: existing.data.id, created: false };
      }
      throw new Error(`Supabase insert failed: ${error.message}`);
    },

    async get(id) {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("id", id)
        .maybeSingle<OrderRow>();
      if (error) throw new Error(`Supabase read failed: ${error.message}`);
      return data ? fromRow(data) : null;
    },
  };
  return store;
}
