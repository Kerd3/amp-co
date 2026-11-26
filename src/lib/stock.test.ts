import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { catalogStock, createMemoryOrderStore } from "./order-store-memory";
import { createOrder, type NewOrder } from "./orders";
import type { CheckoutInput } from "./validation";

const checkout: CheckoutInput = {
  fullName: "Niña Santos",
  phone: "0917 123 4567",
  email: "nina@example.ph",
  country: "PH",
  line1: "12 Mabini Street",
  line2: "",
  barangay: "San Antonio",
  city: "Pasig",
  region: "Metro Manila",
  postalCode: "1605",
  notes: "",
  saveAddress: false,
};

let keyCounter = 0;
const order = (items: { productId: string; color: string; quantity: number }[]) => ({
  checkout,
  items,
  currency: "USD",
  idempotencyKey: `00000000-0000-4000-8000-${String(++keyCounter).padStart(12, "0")}`,
});

describe("stock at checkout", () => {
  it("lets only one of two shoppers buy the last units", async () => {
    const store = createMemoryOrderStore();
    // The catalog has 3 Blue Studio headphones.
    const first = await createOrder(
      order([{ productId: "hp-studio", color: "Blue", quantity: 2 }]),
      store,
    );
    const second = await createOrder(
      order([{ productId: "hp-studio", color: "Blue", quantity: 2 }]),
      store,
    );
    expect(first.ok).toBe(true);
    expect(second).toEqual({
      ok: false,
      error:
        "Studio ANC Headphones (Blue) just sold out, or there aren't enough left. Update your cart to continue.",
    });
    const third = await createOrder(
      order([{ productId: "hp-studio", color: "Blue", quantity: 1 }]),
      store,
    );
    expect(third.ok).toBe(true);
  });

  it("changes no stock when any line cannot be filled", async () => {
    const store = createMemoryOrderStore();
    await createOrder(order([{ productId: "hp-studio", color: "Blue", quantity: 3 }]), store);
    const mixed = await createOrder(
      order([
        { productId: "ac-cable", color: "Black", quantity: 1 },
        { productId: "hp-studio", color: "Blue", quantity: 1 },
      ]),
      store,
    );
    expect(mixed.ok).toBe(false);
    // The cable line was not taken: all 120 are still there.
    const cables = await createOrder(
      order([{ productId: "ac-cable", color: "Black", quantity: 120 }]),
      store,
    );
    expect(cables.ok).toBe(true);
  });

  it("does not take stock twice for a repeated key", async () => {
    const store = createMemoryOrderStore();
    const request = order([{ productId: "hp-studio", color: "Blue", quantity: 3 }]);
    const first = await createOrder(request, store);
    const again = await createOrder(request, store);
    expect(again).toEqual(first);
  });
});

describe("migration 0003 seed", () => {
  it("starts with exactly the catalog stock", () => {
    const sql = readFileSync(
      path.join(process.cwd(), "supabase/migrations/0003_stock.sql"),
      "utf8",
    );
    const rows = [...sql.matchAll(/\('([a-z-]+)', '([A-Za-z]+)', (\d+)\)/g)].map(
      ([, id, color, qty]) => [`${id}:${color}`, Number(qty)] as const,
    );
    expect(new Map(rows)).toEqual(catalogStock());
  });
});

describe("Supabase store", () => {
  it("turns the database's insufficient_stock error into OutOfStockError", async () => {
    vi.resetModules();
    vi.doMock("@supabase/supabase-js", () => ({
      createClient: () => ({
        rpc: () => ({
          single: async () => ({
            data: null,
            error: { message: "insufficient_stock", details: "hp-studio:Blue" },
          }),
        }),
      }),
    }));
    const { createSupabaseOrderStore } = await import("./order-store-supabase");
    // Same fresh module copy as the store, so the class identity matches.
    const { OutOfStockError: FreshOutOfStockError } = await import("./orders");
    const store = createSupabaseOrderStore("https://example.supabase.co", "test-key");
    const attempt = store.insert({ items: [] } as unknown as NewOrder);
    await expect(attempt).rejects.toBeInstanceOf(FreshOutOfStockError);
    await expect(attempt).rejects.toMatchObject({ productId: "hp-studio", color: "Blue" });
    vi.doUnmock("@supabase/supabase-js");
  });

  it("maps a successful place_order result", async () => {
    vi.resetModules();
    vi.doMock("@supabase/supabase-js", () => ({
      createClient: () => ({
        rpc: (name: string, args: { p_order: { payment_method: string } }) => ({
          single: async () => {
            expect(name).toBe("place_order");
            expect(args.p_order.payment_method).toBe("COD");
            return {
              data: { order_id: "AMP-2026-000001", order_view_token: "tok", was_created: true },
              error: null,
            };
          },
        }),
      }),
    }));
    const { createSupabaseOrderStore } = await import("./order-store-supabase");
    const store = createSupabaseOrderStore("https://example.supabase.co", "test-key");
    await expect(
      store.insert({ items: [], paymentMethod: "COD" } as unknown as NewOrder),
    ).resolves.toEqual({ id: "AMP-2026-000001", viewToken: "tok", created: true });
    vi.doUnmock("@supabase/supabase-js");
  });
});

describe("development store", () => {
  it("checks stock but does not reduce it when told not to", async () => {
    const store = createMemoryOrderStore(undefined, { reduceStock: false });
    for (let i = 0; i < 3; i++) {
      const result = await createOrder(
        order([{ productId: "hp-studio", color: "Blue", quantity: 3 }]),
        store,
      );
      expect(result.ok).toBe(true);
    }
    // Still refuses more than the catalog has, and sold-out colours.
    expect(
      (await createOrder(order([{ productId: "hp-studio", color: "Blue", quantity: 4 }]), store))
        .ok,
    ).toBe(false);
    expect(
      (await createOrder(order([{ productId: "wr-band", color: "Black", quantity: 1 }]), store)).ok,
    ).toBe(false);
  });
});
