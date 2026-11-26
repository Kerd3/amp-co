import { create } from "zustand";
import { persist, type PersistStorage } from "zustand/middleware";
import { DEFAULT_CURRENCY, isCurrency, type Currency } from "./money";

export const CURRENCY_STORAGE_KEY = "amp-co-currency";

type PersistedCurrency = { currency: Currency };

type CurrencyState = PersistedCurrency & {
  setCurrency: (currency: Currency) => void;
};

/**
 * Keeps <html data-currency> in sync so the CSS in globals.css shows the
 * matching value inside every <Price>.
 */
export function applyCurrencyToDocument(currency: Currency): void {
  if (typeof document !== "undefined") document.documentElement.dataset.currency = currency;
}

/** localStorage wrapper that never throws (private mode, quota, corrupted JSON). */
const safeStorage: PersistStorage<PersistedCurrency> = {
  getItem(name) {
    try {
      const raw = window.localStorage.getItem(name);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  setItem(name, value) {
    try {
      window.localStorage.setItem(name, JSON.stringify(value));
    } catch {
      // Storage unavailable: the choice lasts for this page view only.
    }
  },
  removeItem(name) {
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore.
    }
  },
};

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set) => ({
      currency: DEFAULT_CURRENCY,
      setCurrency: (currency) => {
        applyCurrencyToDocument(currency);
        set({ currency });
      },
    }),
    {
      name: CURRENCY_STORAGE_KEY,
      storage: safeStorage,
      partialize: ({ currency }) => ({ currency }),
      // A tampered or unknown value falls back to the default instead of crashing.
      merge: (persisted, current) => {
        const stored = (persisted as Partial<PersistedCurrency> | null)?.currency;
        return isCurrency(stored) ? { ...current, currency: stored } : current;
      },
      onRehydrateStorage: () => (state) => {
        if (state) applyCurrencyToDocument(state.currency);
      },
      // Hydrated on the client by <StoreHydrator /> so server and first client render match.
      skipHydration: true,
    },
  ),
);
