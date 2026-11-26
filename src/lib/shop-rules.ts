import { money } from "./money";

/** Store rules from docs/SPEC.md ("Shipping and fees" and "Other store rules"). */

/** Orders at or above this subtotal ship free. */
export const FREE_SHIPPING_THRESHOLD = money(50, 2500, 45, 40);

/** Shipping fee for orders below the free-shipping threshold. */
export const SHIPPING_FEE = money(5, 150, 5, 4);

/** Discount when the cart holds headphones or earbuds plus a speaker. */
export const BUNDLE_DISCOUNT_PERCENT = 10;

export const WARRANTY_YEARS = 1;

export const RETURN_DAYS = 30;
