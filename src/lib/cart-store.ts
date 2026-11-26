import { create } from "zustand";
import { persist, type PersistStorage } from "zustand/middleware";
import { getProductById } from "@/data/products";
import { addToCart, reconcileCart, removeLine, setLineQuantity, type AddResult } from "./cart";
import type { CartItem } from "./types";
import { cartItemsSchema } from "./validation";

export const CART_STORAGE_KEY = "amp-co-cart";

type LineKey = Pick<CartItem, "productId" | "color">;

type CartState = {
  items: CartItem[];
  /** False until the saved cart has been read, so the UI never flashes "empty". */
  hydrated: boolean;
  miniCartOpen: boolean;
  add: (item: CartItem) => AddResult;
  setQuantity: (line: LineKey, quantity: number) => void;
  remove: (line: LineKey) => void;
  clear: () => void;
  /** Applies catalog changes to the saved cart and returns notices to show. */
  reconcile: () => string[];
  openMiniCart: () => void;
  closeMiniCart: () => void;
};

const stockOf = ({ productId, color }: LineKey) =>
  getProductById(productId)?.colors.find((c) => c.name === color)?.stock ?? 0;

/** localStorage wrapper that never throws (private mode, quota, corrupted JSON). */
const safeStorage: PersistStorage<{ items: CartItem[] }> = {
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
      // Storage unavailable: the cart lasts for this page view only.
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

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      hydrated: false,
      miniCartOpen: false,
      add: (item) => {
        const result = addToCart(get().items, item, stockOf(item));
        set({ items: result.items });
        return result;
      },
      setQuantity: (line, quantity) =>
        set((state) => ({ items: setLineQuantity(state.items, line, quantity, stockOf(line)) })),
      remove: (line) => set((state) => ({ items: removeLine(state.items, line) })),
      clear: () => set({ items: [] }),
      reconcile: () => {
        const { items, notices } = reconcileCart(get().items, getProductById);
        if (notices.length > 0) set({ items });
        return notices;
      },
      openMiniCart: () => set({ miniCartOpen: true }),
      closeMiniCart: () => set({ miniCartOpen: false }),
    }),
    {
      name: CART_STORAGE_KEY,
      version: 1,
      storage: safeStorage,
      partialize: ({ items }) => ({ items }),
      // A tampered or corrupted cart resets to empty instead of crashing.
      merge: (persisted, current) => {
        const parsed = cartItemsSchema.safeParse((persisted as { items?: unknown } | null)?.items);
        return { ...current, items: parsed.success ? parsed.data : [] };
      },
      onRehydrateStorage: () => () => {
        useCartStore.setState({ hydrated: true });
      },
      // Hydrated on the client by <StoreHydrator /> so server and first client render match.
      skipHydration: true,
    },
  ),
);
