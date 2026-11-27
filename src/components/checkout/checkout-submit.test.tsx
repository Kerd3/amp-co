import { act, render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCartStore } from "@/lib/cart-store";
import { useCurrencyStore } from "@/lib/currency-store";
import { useToastStore } from "@/lib/toast-store";
import { CheckoutView, NETWORK_ERROR } from "./CheckoutView";

const push = vi.fn();
const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace }) }));

const placeOrder = vi.fn();
vi.mock("@/app/checkout/actions", () => ({ placeOrder: (input: unknown) => placeOrder(input) }));

async function fillAndSubmit(user: UserEvent) {
  await user.type(screen.getByRole("textbox", { name: "Full name" }), "Niña Santos");
  await user.type(screen.getByRole("textbox", { name: "Mobile number" }), "0917 123 4567");
  await user.type(screen.getByRole("textbox", { name: "Email" }), "nina@example.ph");
  await user.type(screen.getByRole("textbox", { name: "Address line 1" }), "12 Mabini Street");
  await user.type(screen.getByRole("textbox", { name: "Barangay" }), "San Antonio");
  await user.type(screen.getByRole("textbox", { name: "City or municipality" }), "Pasig");
  await user.type(screen.getByRole("textbox", { name: "Province" }), "Metro Manila");
  await user.type(screen.getByRole("textbox", { name: "Postal code" }), "1605");
  await user.click(screen.getByRole("button", { name: /Place order/ }));
}

beforeEach(() => {
  push.mockReset();
  replace.mockReset();
  placeOrder.mockReset();
  useToastStore.setState({ toasts: [] });
  useCurrencyStore.setState({ currency: "PHP" });
  render(<CheckoutView />);
  act(() => {
    useCartStore.setState({
      items: [{ productId: "hp-studio", color: "Black", quantity: 1 }],
      hydrated: true,
    });
  });
});

describe("placing an order", () => {
  it("sends only choices and the raw form, then clears the cart and opens the confirmation", async () => {
    const user = userEvent.setup();
    placeOrder.mockResolvedValue({ ok: true, orderId: "AMP-2026-000001", viewToken: "tok-1" });
    await fillAndSubmit(user);

    const input = placeOrder.mock.calls[0][0];
    expect(input).toMatchObject({
      items: [{ productId: "hp-studio", color: "Black", quantity: 1 }],
      currency: "PHP",
      checkout: { fullName: "Niña Santos", phone: "0917 123 4567", country: "PH" },
    });
    expect(input.idempotencyKey).toMatch(/^[0-9a-f-]{36}$/);
    expect(JSON.stringify(input)).not.toMatch(/price|total|subtotal/i);

    expect(useCartStore.getState().items).toEqual([]);
    expect(push).toHaveBeenCalledWith("/order/AMP-2026-000001?token=tok-1");
    expect(replace).not.toHaveBeenCalledWith("/cart");
  });

  it("keeps the cart and the form, and shows the server's message, when the order is refused", async () => {
    const user = userEvent.setup();
    placeOrder.mockResolvedValue({ ok: false, error: "Pulse Band (Black) is sold out." });
    await fillAndSubmit(user);
    expect(useToastStore.getState().toasts.at(-1)).toMatchObject({
      tone: "error",
      message: "Pulse Band (Black) is sold out.",
    });
    expect(useCartStore.getState().items).toHaveLength(1);
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveValue("Niña Santos");
    expect(push).not.toHaveBeenCalled();
  });

  it("retries after a network error with the same key, so no duplicate order", async () => {
    const user = userEvent.setup();
    placeOrder
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce({ ok: true, orderId: "AMP-2026-000002", viewToken: "tok-2" });
    await fillAndSubmit(user);
    expect(useToastStore.getState().toasts.at(-1)?.message).toBe(NETWORK_ERROR);
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveValue("nina@example.ph");

    await user.click(screen.getByRole("button", { name: /Place order/ }));
    expect(placeOrder).toHaveBeenCalledTimes(2);
    expect(placeOrder.mock.calls[1][0].idempotencyKey).toBe(
      placeOrder.mock.calls[0][0].idempotencyKey,
    );
    expect(push).toHaveBeenCalledWith("/order/AMP-2026-000002?token=tok-2");
  });

  it("uses a new key when the cart, currency or form changed after a failed attempt", async () => {
    const user = userEvent.setup();
    placeOrder.mockRejectedValue(new TypeError("Failed to fetch"));
    await fillAndSubmit(user);
    const keys = () => placeOrder.mock.calls.map((call) => call[0].idempotencyKey);

    // Cart changed: a different order, so it must not reuse the first key.
    act(() => {
      useCartStore.setState({ items: [{ productId: "ac-cable", color: "Black", quantity: 3 }] });
    });
    await user.click(screen.getByRole("button", { name: /Place order/ }));
    // Currency changed.
    act(() => {
      useCurrencyStore.setState({ currency: "GBP" });
    });
    await user.click(screen.getByRole("button", { name: /Place order/ }));
    // Form changed.
    await user.type(screen.getByRole("textbox", { name: /Landmark/ }), "Blue gate");
    await user.click(screen.getByRole("button", { name: /Place order/ }));
    // Nothing changed: the same request may reuse its key.
    await user.click(screen.getByRole("button", { name: /Place order/ }));

    expect(new Set(keys().slice(0, 4)).size).toBe(4);
    expect(keys()[4]).toBe(keys()[3]);
  });
});
