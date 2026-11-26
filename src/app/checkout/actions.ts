"use server";

import { getOrderStore, OrderStoreNotConfiguredError } from "@/lib/order-store";
import { ORDER_ERRORS, createOrder, type PlaceOrderResult } from "@/lib/orders";

/**
 * Places a cash-on-delivery order. Treats everything from the browser as
 * untrusted: the form is validated again, stock is checked, and all prices
 * and totals are recalculated from the catalog before saving.
 */
export async function placeOrder(input: unknown): Promise<PlaceOrderResult> {
  try {
    return await createOrder(input, getOrderStore());
  } catch (error) {
    if (error instanceof OrderStoreNotConfiguredError) console.error(error.message);
    else console.error("placeOrder failed", error);
    return { ok: false, error: ORDER_ERRORS.storeFailed };
  }
}
