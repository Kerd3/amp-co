import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { CART_STORAGE_KEY, useCartStore } from "@/lib/cart-store";
import { useCurrencyStore } from "@/lib/currency-store";
import type { CartItem } from "@/lib/types";
import { CartPageView } from "./CartPageView";
import { MiniCart } from "./MiniCart";

const item = (productId: string, color: string, quantity = 1): CartItem => ({
  productId,
  color,
  quantity,
});

const setCart = (items: CartItem[]) =>
  act(() => {
    useCartStore.setState({ items, hydrated: true });
  });

beforeEach(() => {
  window.localStorage.clear();
  useCartStore.setState({ items: [], hydrated: false, miniCartOpen: false });
  useCurrencyStore.setState({ currency: "USD" });
});

describe("cart store persistence", () => {
  it("saves the cart and restores it on reload", async () => {
    useCartStore.getState().add(item("sp-mini", "White", 2));
    const raw = window.localStorage.getItem(CART_STORAGE_KEY)!;
    expect(JSON.parse(raw).state.items).toEqual([item("sp-mini", "White", 2)]);

    // Simulate a reload: fresh in-memory state, saved value still in storage.
    useCartStore.setState({ items: [], hydrated: false });
    window.localStorage.setItem(CART_STORAGE_KEY, raw);
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().items).toEqual([item("sp-mini", "White", 2)]);
    expect(useCartStore.getState().hydrated).toBe(true);
  });

  it.each([
    ["corrupted JSON", "{not json"],
    ["a wrong shape", JSON.stringify({ state: { items: "lots" }, version: 1 })],
    ["negative quantities", JSON.stringify({ state: { items: [item("sp-mini", "White", -4)] } })],
    [
      "injected prices",
      JSON.stringify({ state: { items: [{ productId: "x", color: "Black", quantity: "1e9" }] } }),
    ],
  ])("resets to an empty cart instead of crashing for %s", async (_label, raw) => {
    window.localStorage.setItem(CART_STORAGE_KEY, raw);
    await expect(useCartStore.persist.rehydrate()).resolves.not.toThrow();
    expect(useCartStore.getState().items).toEqual([]);
    expect(useCartStore.getState().hydrated).toBe(true);
  });

  it("reconciles a saved cart with the catalog and returns notices", () => {
    useCartStore.setState({ items: [item("retired", "Black"), item("hp-studio", "Blue", 7)] });
    const notices = useCartStore.getState().reconcile();
    expect(useCartStore.getState().items).toEqual([item("hp-studio", "Blue", 3)]);
    expect(notices).toHaveLength(2);
  });
});

describe("cart page", () => {
  it("shows a loading state until the saved cart is read, never a false empty cart", () => {
    render(<CartPageView />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading your cart");
    expect(screen.queryByText("Your cart is empty")).not.toBeInTheDocument();
  });

  it("shows an empty cart with a Shop link", () => {
    render(<CartPageView />);
    setCart([]);
    expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start shopping" })).toHaveAttribute("href", "/shop");
  });

  it("lists lines with totals, shipping and a free-shipping hint", () => {
    render(<CartPageView />);
    setCart([item("ac-cable", "Black", 2)]);
    const summary = screen.getByRole("region", { name: "Order summary" });
    expect(within(summary).getByText("Subtotal").nextSibling).toHaveTextContent("$12");
    expect(within(summary).getByText("Shipping").nextSibling).toHaveTextContent("$5");
    expect(within(summary).getByText("Total").nextSibling).toHaveTextContent("$17");
    expect(summary).toHaveTextContent("Add $38 more for free shipping.");
    expect(screen.getByRole("link", { name: "Checkout" })).toHaveAttribute("href", "/checkout");
  });

  it("updates totals when the quantity changes and removes lines", async () => {
    const user = userEvent.setup();
    render(<CartPageView />);
    setCart([item("hp-studio", "Black"), item("ac-cable", "Black")]);
    await user.click(
      screen.getByRole("button", {
        name: "Increase quantity of Studio ANC Headphones (Black)",
      }),
    );
    expect(useCartStore.getState().items[0].quantity).toBe(2);
    expect(screen.getByText("Total").nextSibling).toHaveTextContent("$184");
    await user.click(
      screen.getByRole("button", { name: "Remove USB-C Braided Cable (1 m) (Black)" }),
    );
    expect(useCartStore.getState().items).toEqual([item("hp-studio", "Black", 2)]);
    expect(screen.getByText("Shipping").nextSibling).toHaveTextContent("Free");
  });

  it("shows the bundle discount and suggests it when half the bundle is there", () => {
    render(<CartPageView />);
    setCart([item("eb-pro", "Black")]);
    expect(screen.getByText("Add any speaker to save 10% with the bundle offer.")).toBeVisible();
    setCart([item("eb-pro", "Black"), item("sp-mini", "Blue")]);
    expect(screen.getByText("Bundle discount (10%)").nextSibling).toHaveTextContent("−$7");
    expect(screen.getByText("Total").nextSibling).toHaveTextContent("$66");
  });

  it("prices everything in the selected currency", () => {
    render(<CartPageView />);
    act(() => {
      useCurrencyStore.setState({ currency: "PHP" });
    });
    setCart([item("hp-studio", "Black")]);
    expect(screen.getByText("Total").nextSibling).toHaveTextContent("₱4,999");
  });

  it("marks sold-out lines and blocks checkout until they are removed", async () => {
    const user = userEvent.setup();
    render(<CartPageView />);
    setCart([item("wr-band", "Black"), item("ac-cable", "Black")]);
    expect(screen.getByText("No longer available")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Checkout" })).toBeDisabled();
    expect(
      screen.getByText("Remove items that are no longer available to check out."),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Remove Pulse Band (Black)" }));
    expect(screen.getByRole("link", { name: "Checkout" })).toBeInTheDocument();
  });
});

describe("MiniCart", () => {
  it("opens from the store, lists the cart and closes", async () => {
    const user = userEvent.setup();
    render(<MiniCart />);
    setCart([item("sp-tower", "Blue", 2)]);
    act(() => {
      useCartStore.getState().openMiniCart();
    });
    const dialog = screen.getByRole("dialog", { name: /Your cart/ });
    expect(dialog).toHaveAttribute("open");
    expect(within(dialog).getByText("(2 items)")).toBeInTheDocument();
    expect(within(dialog).getByRole("link", { name: "View cart" })).toHaveAttribute(
      "href",
      "/cart",
    );
    await user.click(within(dialog).getByRole("button", { name: "Close cart" }));
    expect(useCartStore.getState().miniCartOpen).toBe(false);
  });

  it("closes when the shopper follows a link", async () => {
    const user = userEvent.setup();
    render(<MiniCart />);
    setCart([item("sp-tower", "Blue")]);
    act(() => {
      useCartStore.getState().openMiniCart();
    });
    await user.click(screen.getByRole("link", { name: "View cart" }));
    expect(useCartStore.getState().miniCartOpen).toBe(false);
  });
});
