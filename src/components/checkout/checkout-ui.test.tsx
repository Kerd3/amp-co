import { act, render, screen, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCartStore } from "@/lib/cart-store";
import { useCurrencyStore } from "@/lib/currency-store";
import type { CartItem } from "@/lib/types";
import { CheckoutView } from "./CheckoutView";
import { SAVED_ADDRESS_KEY } from "./saved-address";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

const setCart = (items: CartItem[]) =>
  act(() => {
    useCartStore.setState({ items, hydrated: true });
  });

const field = (name: string) => screen.getByLabelText(name, { exact: false });

async function fillValidPhilippineOrder(user: UserEvent) {
  await user.type(screen.getByRole("textbox", { name: "Full name" }), "Niña Santos");
  await user.type(screen.getByRole("textbox", { name: "Mobile number" }), "0917 123 4567");
  await user.type(screen.getByRole("textbox", { name: "Email" }), "nina@example.ph");
  await user.type(screen.getByRole("textbox", { name: "Address line 1" }), "12 Mabini Street");
  await user.type(screen.getByRole("textbox", { name: "Barangay" }), "San Antonio");
  await user.type(screen.getByRole("textbox", { name: "City or municipality" }), "Pasig");
  await user.type(screen.getByRole("textbox", { name: "Province" }), "Metro Manila");
  await user.type(screen.getByRole("textbox", { name: "Postal code" }), "1605");
}

beforeEach(() => {
  replace.mockClear();
  window.localStorage.clear();
  useCartStore.setState({ items: [], hydrated: false });
  useCurrencyStore.setState({ currency: "USD" });
});

describe("checkout page", () => {
  it("waits for the saved cart, then sends an empty cart back to /cart", () => {
    render(<CheckoutView />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading checkout");
    expect(replace).not.toHaveBeenCalled();
    setCart([]);
    expect(replace).toHaveBeenCalledWith("/cart");
  });

  it("shows the order summary, the amount to pay on delivery and the COD notice", () => {
    render(<CheckoutView />);
    setCart([
      { productId: "hp-studio", color: "Black", quantity: 1 },
      { productId: "sp-mini", color: "Blue", quantity: 1 },
    ]);
    const summary = screen.getByRole("region", { name: "Order summary" });
    expect(within(summary).getByText("Amount to pay on delivery").nextSibling).toHaveTextContent(
      "$96",
    );
    expect(within(summary).getByText("Bundle discount (10%)")).toBeInTheDocument();
    expect(
      screen.getByText("Pay with cash when your order arrives. Please prepare the exact amount."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Place order ($96)" })).toBeEnabled();
  });

  it("updates totals when the currency changes", () => {
    render(<CheckoutView />);
    setCart([{ productId: "hp-studio", color: "Black", quantity: 1 }]);
    act(() => {
      useCurrencyStore.setState({ currency: "GBP" });
    });
    expect(screen.getByRole("button", { name: "Place order (£75)" })).toBeInTheDocument();
  });

  it("blocks checkout while sold-out items are in the cart", () => {
    render(<CheckoutView />);
    setCart([
      { productId: "wr-band", color: "Black", quantity: 1 },
      { productId: "ac-cable", color: "Black", quantity: 1 },
    ]);
    expect(screen.getByRole("button", { name: /Place order/ })).toBeDisabled();
    expect(screen.getByRole("link", { name: "Review your cart" })).toHaveAttribute("href", "/cart");
  });
});

describe("checkout form", () => {
  beforeEach(() => {
    render(<CheckoutView onPlaceOrder={onPlaceOrder} />);
    setCart([{ productId: "hp-studio", color: "Black", quantity: 1 }]);
  });
  const onPlaceOrder = vi.fn();
  beforeEach(() => {
    onPlaceOrder.mockReset();
  });

  it("shows Barangay only for the Philippines and a State list for the US", async () => {
    const user = userEvent.setup();
    expect(screen.getByRole("textbox", { name: "Barangay" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Province" })).toBeInTheDocument();

    await user.selectOptions(screen.getByRole("combobox", { name: "Country" }), "US");
    expect(screen.queryByRole("textbox", { name: "Barangay" })).not.toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "State" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "ZIP code" })).toBeInTheDocument();

    await user.selectOptions(screen.getByRole("combobox", { name: "Country" }), "GB");
    expect(screen.getByRole("textbox", { name: "County (optional)" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Postcode" })).toBeInTheDocument();
  });

  it("lists every problem in a focused summary on submit, with inline errors too", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /Place order/ }));
    const summary = screen.getByRole("alert");
    expect(summary).toHaveFocus();
    expect(within(summary).getByRole("heading")).toHaveTextContent("There are 8 problems");
    expect(
      within(summary)
        .getAllByRole("link")
        .map((l) => l.textContent),
    ).toEqual([
      "Enter your full name.",
      "Enter your mobile number.",
      "Enter your email address.",
      "Enter your house or unit number and street.",
      "Enter your barangay.",
      "Enter your city or municipality.",
      "Enter your province.",
      "Enter your postal code.",
    ]);
    expect(screen.getByRole("textbox", { name: "Full name" })).toHaveAccessibleDescription(
      "Enter your full name.",
    );
    expect(onPlaceOrder).not.toHaveBeenCalled();
  });

  it("summary links move focus to the field", async () => {
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /Place order/ }));
    await user.click(screen.getByRole("link", { name: "Enter your barangay." }));
    expect(screen.getByRole("textbox", { name: "Barangay" })).toHaveFocus();
  });

  it("checks a field when it loses focus", async () => {
    const user = userEvent.setup();
    await user.type(screen.getByRole("textbox", { name: "Mobile number" }), "12345");
    await user.tab();
    expect(screen.getByRole("textbox", { name: "Mobile number" })).toHaveAccessibleDescription(
      expect.stringContaining("Enter a valid mobile number for Philippines."),
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("places a valid order with the phone in international format", async () => {
    const user = userEvent.setup();
    await fillValidPhilippineOrder(user);
    await user.click(screen.getByRole("button", { name: /Place order/ }));
    expect(onPlaceOrder).toHaveBeenCalledTimes(1);
    expect(onPlaceOrder.mock.calls[0][0]).toMatchObject({
      customer: { fullName: "Niña Santos", phone: "+639171234567", email: "nina@example.ph" },
      address: { country: "PH", barangay: "San Antonio", postalCode: "1605" },
      saveAddress: false,
    });
  });

  it("disables Place order while submitting, so a double click places one order", async () => {
    const user = userEvent.setup();
    let finish = () => {};
    onPlaceOrder.mockImplementation(() => new Promise<void>((resolve) => (finish = resolve)));
    await fillValidPhilippineOrder(user);
    const button = screen.getByRole("button", { name: /Place order/ });
    await user.dblClick(button);
    expect(onPlaceOrder).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Placing order..." })).toBeDisabled();
    await act(async () => finish());
  });

  it("saves the address in the browser when asked and fills it in next time", async () => {
    const user = userEvent.setup();
    await fillValidPhilippineOrder(user);
    await user.click(screen.getByRole("checkbox", { name: "Save address for next time" }));
    await user.click(screen.getByRole("button", { name: /Place order/ }));
    const saved = JSON.parse(window.localStorage.getItem(SAVED_ADDRESS_KEY)!);
    expect(saved).toMatchObject({ country: "PH", line1: "12 Mabini Street", postalCode: "1605" });
    expect(saved).not.toHaveProperty("phone");
  });

  it("uses the field helper text for the selected country", () => {
    expect(field("Mobile number")).toHaveAccessibleDescription(
      "The courier calls this number. For example 0917 123 4567.",
    );
  });
});

describe("saved address", () => {
  it("prefills the form and ticks the box", () => {
    window.localStorage.setItem(
      SAVED_ADDRESS_KEY,
      JSON.stringify({
        country: "US",
        line1: "1 Main St",
        city: "Austin",
        region: "TX",
        postalCode: "73301",
      }),
    );
    render(<CheckoutView />);
    setCart([{ productId: "hp-studio", color: "Black", quantity: 1 }]);
    expect(screen.getByRole("combobox", { name: "Country" })).toHaveValue("US");
    expect(screen.getByRole("textbox", { name: "Address line 1" })).toHaveValue("1 Main St");
    expect(screen.getByRole("combobox", { name: "State" })).toHaveValue("TX");
    expect(screen.getByRole("checkbox", { name: "Save address for next time" })).toBeChecked();
  });

  it("ignores a tampered saved address", () => {
    window.localStorage.setItem(SAVED_ADDRESS_KEY, JSON.stringify({ country: "XX", evil: true }));
    render(<CheckoutView />);
    setCart([{ productId: "hp-studio", color: "Black", quantity: 1 }]);
    expect(screen.getByRole("combobox", { name: "Country" })).toHaveValue("PH");
    expect(screen.getByRole("checkbox", { name: "Save address for next time" })).not.toBeChecked();
  });
});
