import { describe, expect, it, vi } from "vitest";
import { getProductById } from "@/data/products";
import { getOrderForView, tokensMatch } from "./order-store";
import { createMemoryOrderStore } from "./order-store-memory";
import { fromRow, toRow } from "./order-store-supabase";
import { ORDER_ERRORS, createOrder, formatOrderNumber, orderPath, type OrderStore } from "./orders";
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

const KEY = "3f0e5a2c-8a4b-4c1d-9e2f-1a2b3c4d5e6f";

const request = (overrides: Record<string, unknown> = {}) => ({
  checkout,
  items: [
    { productId: "hp-studio", color: "Black", quantity: 1 },
    { productId: "sp-mini", color: "Blue", quantity: 1 },
  ],
  currency: "PHP",
  idempotencyKey: KEY,
  ...overrides,
});

describe("createOrder", () => {
  it("saves an order with totals recalculated on the server", async () => {
    const store = createMemoryOrderStore();
    const result = await createOrder(request(), store);
    expect(result).toEqual({
      ok: true,
      orderId: formatOrderNumber(1),
      viewToken: expect.stringMatching(/^[0-9a-f-]{36}$/),
    });
    const order = (await store.get(formatOrderNumber(1)))!;
    // ₱4,999 + ₱999 = ₱5,998; bundle 10% = ₱600; free shipping.
    expect(order).toMatchObject({
      currency: "PHP",
      subtotal: 599800,
      discount: 60000,
      shipping: 0,
      total: 539800,
      status: "pending",
      paymentMethod: "COD",
      customer: { fullName: "Niña Santos", phone: "+639171234567", email: "nina@example.ph" },
      address: { country: "PH", barangay: "San Antonio", postalCode: "1605" },
    });
    expect(order.items).toEqual([
      {
        productId: "hp-studio",
        name: "Studio ANC Headphones",
        color: "Black",
        quantity: 1,
        unitPrice: 499900,
      },
      { productId: "sp-mini", name: "Mini Speaker", color: "Blue", quantity: 1, unitPrice: 99900 },
    ]);
  });

  it("ignores prices and totals sent by the browser", async () => {
    const store = createMemoryOrderStore();
    const tampered = request({
      items: [{ productId: "hp-studio", color: "Black", quantity: 1, unitPrice: 1, price: 1 }],
      total: 1,
      subtotal: 1,
      discount: 999999,
    });
    const result = await createOrder(tampered, store);
    expect(result.ok).toBe(true);
    const order = (await store.get(formatOrderNumber(1)))!;
    expect(order.items[0].unitPrice).toBe(499900);
    expect(order.total).toBe(499900);
    expect(order.discount).toBe(0);
  });

  it("uses the currency the order was placed in", async () => {
    const store = createMemoryOrderStore();
    await createOrder(request({ currency: "GBP" }), store);
    expect(await store.get(formatOrderNumber(1))).toMatchObject({
      currency: "GBP",
      subtotal: 9000,
    });
  });

  it("returns the same order when the same checkout is submitted twice", async () => {
    const store = createMemoryOrderStore();
    const first = await createOrder(request(), store);
    const second = await createOrder(request(), store);
    expect(second).toEqual(first);
    const third = await createOrder(
      request({ idempotencyKey: "0b0c1d2e-3f40-4a5b-8c6d-7e8f90a1b2c3" }),
      store,
    );
    expect(third).toMatchObject({ ok: true, orderId: formatOrderNumber(2) });
  });

  it("rejects a sold-out colour", async () => {
    const result = await createOrder(
      request({ items: [{ productId: "wr-band", color: "Black", quantity: 1 }] }),
      createMemoryOrderStore(),
    );
    expect(result).toEqual({
      ok: false,
      error: "Pulse Band (Black) is sold out. Remove it from your cart to continue.",
    });
  });

  it("rejects quantities above stock, including repeated lines that add up", async () => {
    const tooMany = await createOrder(
      request({ items: [{ productId: "hp-studio", color: "Blue", quantity: 4 }] }),
      createMemoryOrderStore(),
    );
    expect(tooMany).toMatchObject({ ok: false, error: expect.stringContaining("Only 3") });

    const split = await createOrder(
      request({
        items: [
          { productId: "hp-studio", color: "Blue", quantity: 2 },
          { productId: "hp-studio", color: "Blue", quantity: 2 },
        ],
      }),
      createMemoryOrderStore(),
    );
    expect(split).toMatchObject({ ok: false, error: expect.stringContaining("Only 3") });
  });

  it("rejects products and colours that are not in the catalog", async () => {
    for (const item of [
      { productId: "made-up", color: "Black", quantity: 1 },
      { productId: "hp-studio", color: "Gold", quantity: 1 },
    ]) {
      const result = await createOrder(request({ items: [item] }), createMemoryOrderStore());
      expect(result).toMatchObject({ ok: false, error: expect.stringContaining("no longer sold") });
    }
  });

  it("validates the form again on the server", async () => {
    const result = await createOrder(
      request({ checkout: { ...checkout, phone: "12345", barangay: "" } }),
      createMemoryOrderStore(),
    );
    expect(result).toEqual({
      ok: false,
      error: ORDER_ERRORS.invalidDetails,
      fieldErrors: {
        phone: "Enter a valid mobile number for Philippines.",
        barangay: "Enter your barangay.",
      },
    });
  });

  it.each([
    ["an empty cart", { items: [] }],
    ["an unknown currency", { currency: "JPY" }],
    ["a missing idempotency key", { idempotencyKey: "not-a-uuid" }],
    ["a negative quantity", { items: [{ productId: "hp-studio", color: "Black", quantity: -1 }] }],
  ])("rejects %s", async (_label, overrides) => {
    const result = await createOrder(request(overrides), createMemoryOrderStore());
    expect(result).toEqual({ ok: false, error: ORDER_ERRORS.badRequest });
  });

  it("rejects input that is not an object at all", async () => {
    expect(await createOrder("drop table orders", createMemoryOrderStore())).toEqual({
      ok: false,
      error: ORDER_ERRORS.badRequest,
    });
  });

  it("reports a friendly error when saving fails", async () => {
    const failing: OrderStore = {
      insert: () => Promise.reject(new Error("db down")),
      get: async () => null,
    };
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await createOrder(request(), failing)).toEqual({
      ok: false,
      error: ORDER_ERRORS.storeFailed,
    });
    spy.mockRestore();
  });

  it("stores names, notes and HTML exactly as typed (escaped later when shown)", async () => {
    const store = createMemoryOrderStore();
    await createOrder(
      request({ checkout: { ...checkout, fullName: "Müller 😀", notes: "<b>gate</b>" } }),
      store,
    );
    expect(await store.get(formatOrderNumber(1))).toMatchObject({
      customer: { fullName: "Müller 😀" },
      address: { notes: "<b>gate</b>" },
    });
  });
});

describe("order numbers and Supabase rows", () => {
  it("formats order numbers like the SQL default", () => {
    expect(formatOrderNumber(123, new Date("2026-11-26T00:00:00Z"))).toBe("AMP-2026-000123");
  });

  it("maps orders to snake_case rows and back", () => {
    const product = getProductById("ac-cable")!;
    const row = toRow({
      currency: "USD",
      items: [
        { productId: product.id, name: product.name, color: "Black", quantity: 1, unitPrice: 600 },
      ],
      subtotal: 600,
      shipping: 500,
      discount: 0,
      total: 1100,
      customer: { fullName: "Jordan Lee", phone: "+12125550123", email: "j@example.com" },
      address: {
        country: "US",
        line1: "1 Main St",
        city: "Austin",
        region: "TX",
        postalCode: "73301",
      },
      paymentMethod: "COD",
      idempotencyKey: KEY,
    });
    expect(row).toMatchObject({ payment_method: "COD", idempotency_key: KEY, total: 1100 });
    const order = fromRow({
      ...row,
      id: "AMP-2026-000001",
      created_at: "2026-11-26T00:00:00Z",
      status: "pending",
      view_token: KEY,
    });
    expect(order).toMatchObject({
      id: "AMP-2026-000001",
      paymentMethod: "COD",
      status: "pending",
      total: 1100,
      viewToken: KEY,
    });
  });
});

describe("getOrderForView", () => {
  async function placed() {
    const store = createMemoryOrderStore();
    const result = await createOrder(request(), store);
    if (!result.ok) throw new Error("order failed");
    return { store, ...result };
  }

  it("returns the order with the right token, without exposing the token", async () => {
    const { store, orderId, viewToken } = await placed();
    const order = await getOrderForView(orderId, viewToken, store);
    expect(order).toMatchObject({ id: orderId, total: 539800 });
    expect(order).not.toHaveProperty("viewToken");
  });

  it.each([
    ["no token", ""],
    ["a wrong token", "00000000-0000-4000-8000-000000000000"],
    ["a token of another length", "short"],
  ])("treats %s like a missing order", async (_label, token) => {
    const { store, orderId } = await placed();
    expect(await getOrderForView(orderId, token, store)).toBeNull();
  });

  it("returns null for an unknown order number", async () => {
    const { store, viewToken } = await placed();
    expect(await getOrderForView("AMP-2026-999999", viewToken, store)).toBeNull();
  });

  it("compares tokens safely", () => {
    expect(tokensMatch("abc", "abc")).toBe(true);
    expect(tokensMatch("abc", "abd")).toBe(false);
    expect(tokensMatch("abc", "abcd")).toBe(false);
  });

  it("builds the private confirmation link", () => {
    expect(orderPath("AMP-2026-000001", KEY)).toBe(`/order/AMP-2026-000001?token=${KEY}`);
  });
});

describe("honeypot", () => {
  it("rejects an order when the hidden field is filled in", async () => {
    const store = createMemoryOrderStore();
    const result = await createOrder(
      request({ checkout: { ...checkout, extraInfo: "http://spam.example" } }),
      store,
    );
    expect(result).toEqual({ ok: false, error: ORDER_ERRORS.badRequest });
    expect(await store.get(formatOrderNumber(1))).toBeNull();
  });

  it("accepts an order when the hidden field is empty", async () => {
    const result = await createOrder(
      request({ checkout: { ...checkout, extraInfo: "" } }),
      createMemoryOrderStore(),
    );
    expect(result.ok).toBe(true);
  });
});
