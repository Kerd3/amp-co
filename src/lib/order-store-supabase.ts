import "server-only";
import { createClient } from "@supabase/supabase-js";
import { OutOfStockError, type NewOrder, type OrderStore, type StoredOrder } from "./orders";
import type { Order } from "./types";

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
      // place_order() (migration 0003) checks and reduces stock and saves the order in one
      // transaction, and returns the existing order for a repeated idempotency key.
      const { data, error } = await supabase
        .rpc("place_order", { p_order: toRow(order) })
        .single<{ order_id: string; order_view_token: string; was_created: boolean }>();

      if (error) {
        if (error.message.includes("insufficient_stock")) {
          const [productId = "", color = ""] = (error.details ?? "").split(":");
          throw new OutOfStockError(productId, color);
        }
        throw new Error(`Supabase place_order failed: ${error.message}`);
      }
      return { id: data.order_id, viewToken: data.order_view_token, created: data.was_created };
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
