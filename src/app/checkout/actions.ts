"use server";

import { headers } from "next/headers";
import { getOrderStore, OrderStoreNotConfiguredError } from "@/lib/order-store";
import { ORDER_ERRORS, createOrder, type PlaceOrderResult } from "@/lib/orders";
import { clientAddress, createRateLimiter } from "@/lib/rate-limit";

/** Up to 10 order attempts per address every 10 minutes (best effort, per server instance). */
const orderAttempts = createRateLimiter({ limit: 10, windowMs: 10 * 60 * 1000 });

/**
 * Places a cash-on-delivery order. Treats everything from the browser as
 * untrusted: the form is validated again, stock is checked, and all prices
 * and totals are recalculated from the catalog before saving.
 */
export async function placeOrder(input: unknown): Promise<PlaceOrderResult> {
  // Production only: in development every request comes from one local address
  // (and the end-to-end suite places dozens of orders), so a limit would only get in the way.
  if (
    process.env.NODE_ENV === "production" &&
    !orderAttempts.allow(clientAddress(await headers()))
  ) {
    return { ok: false, error: ORDER_ERRORS.tooManyAttempts };
  }
  try {
    return await createOrder(input, getOrderStore());
  } catch (error) {
    if (error instanceof OrderStoreNotConfiguredError) console.error(error.message);
    else console.error("placeOrder failed", error);
    return { ok: false, error: ORDER_ERRORS.storeFailed };
  }
}
