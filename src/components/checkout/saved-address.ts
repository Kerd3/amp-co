import type { CheckoutValues, SavedAddress } from "@/lib/validation";
import { savedAddressSchema } from "@/lib/validation";

/** "Save address for next time" keeps the address in this browser only (spec). */
export const SAVED_ADDRESS_KEY = "amp-co-address";

export function loadSavedAddress(): SavedAddress | null {
  try {
    const raw = window.localStorage.getItem(SAVED_ADDRESS_KEY);
    if (!raw) return null;
    const parsed = savedAddressSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function storeSavedAddress(address: CheckoutValues["address"] | null): void {
  try {
    if (address) window.localStorage.setItem(SAVED_ADDRESS_KEY, JSON.stringify(address));
    else window.localStorage.removeItem(SAVED_ADDRESS_KEY);
  } catch {
    // Storage unavailable: nothing is remembered, which is fine.
  }
}
