import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { NewOrder, OrderStore, StoredOrder } from "./orders";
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
  view_token: string;
};

/** Columns the server writes; id, created_at, status and view_token come from database defaults. */
export function toRow(
  order: NewOrder,
): Omit<OrderRow, "id" | "created_at" | "status" | "view_token"> {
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

export function fromRow(row: Omit<OrderRow, "idempotency_key">): StoredOrder {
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
    viewToken: row.view_token,
  };
}

const VIEW_COLUMNS =
  "id, created_at, currency, items, subtotal, shipping, discount, total, customer, address, payment_method, status, view_token";

/**
 * Orders in Supabase, using the service role key. That key bypasses Row Level
 * Security, so this module must only ever run on the server ("server-only").
 */
export function createSupabaseOrderStore(url: string, serviceRoleKey: string): OrderStore {
  const supabase = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return {
    async insert(order) {
      const { data, error } = await supabase
        .from("orders")
        .insert(toRow(order))
        .select("id, view_token")
        .single<{ id: string; view_token: string }>();

      if (!error) return { id: data.id, viewToken: data.view_token, created: true };

      // Same checkout submitted twice: return the order that already exists.
      if (error.code === UNIQUE_VIOLATION) {
        const existing = await supabase
          .from("orders")
          .select("id, view_token")
          .eq("idempotency_key", order.idempotencyKey)
          .single<{ id: string; view_token: string }>();
        if (!existing.error) {
          return { id: existing.data.id, viewToken: existing.data.view_token, created: false };
        }
      }
      throw new Error(`Supabase insert failed: ${error.message}`);
    },

    async get(id) {
      const { data, error } = await supabase
        .from("orders")
        .select(VIEW_COLUMNS)
        .eq("id", id)
        .maybeSingle<Omit<OrderRow, "idempotency_key">>();
      if (error) throw new Error(`Supabase read failed: ${error.message}`);
      return data ? fromRow(data) : null;
    },
  };
}
