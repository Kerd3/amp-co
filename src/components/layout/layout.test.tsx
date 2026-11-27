import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useCartStore } from "@/lib/cart-store";
import { CartButton, cartLabel } from "./CartButton";
import { Footer } from "./Footer";
import { Header } from "./Header";

describe("Header", () => {
  it("has a home link, main navigation, currency selector and cart", () => {
    render(<Header />);
    expect(screen.getByRole("link", { name: "Amp & Co., home" })).toHaveAttribute("href", "/");
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(
      within(nav)
        .getAllByRole("link")
        .map((l) => l.getAttribute("href")),
    ).toEqual([
      "/shop",
      "/shop?category=headphones",
      "/shop?category=earbuds",
      "/shop?category=wearables",
      "/shop?category=speakers",
      "/shop?category=accessories",
    ]);
    expect(screen.getByRole("combobox", { name: "Currency" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cart, 0 items" })).toHaveAttribute(
      "aria-haspopup",
      "dialog",
    );
  });
});

describe("CartButton", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [], miniCartOpen: false });
  });

  it("names the item count for screen readers", () => {
    expect(cartLabel(0)).toBe("Cart, 0 items");
    expect(cartLabel(1)).toBe("Cart, 1 item");
    expect(cartLabel(4)).toBe("Cart, 4 items");
  });

  it("counts every unit in the cart and shows a badge only when there are items", () => {
    render(<CartButton />);
    expect(screen.getByRole("button").textContent).toBe("");
    act(() => {
      useCartStore.setState({
        items: [
          { productId: "hp-studio", color: "Black", quantity: 2 },
          { productId: "ac-cable", color: "Black", quantity: 1 },
        ],
      });
    });
    expect(screen.getByRole("button", { name: "Cart, 3 items" })).toHaveTextContent("3");
    act(() => {
      useCartStore.setState({ items: [{ productId: "ac-cable", color: "Black", quantity: 120 }] });
    });
    expect(screen.getByRole("button")).toHaveTextContent("99+");
  });

  it("opens the mini cart", async () => {
    render(<CartButton />);
    await userEvent.click(screen.getByRole("button", { name: "Cart, 0 items" }));
    expect(useCartStore.getState().miniCartOpen).toBe(true);
    expect(screen.getByRole("button")).toHaveAttribute("aria-expanded", "true");
  });
});

describe("Footer", () => {
  it("lists shop links and the store promises", () => {
    render(<Footer />);
    const shopNav = screen.getByRole("navigation", { name: "Shop" });
    expect(within(shopNav).getByRole("link", { name: "Cart" })).toHaveAttribute("href", "/cart");
    for (const title of [
      "Free shipping",
      "Cash on delivery",
      "1-year warranty",
      "30-day returns",
    ]) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }
  });

  it("shows the free-shipping threshold in every currency for the CSS switch", () => {
    const { container } = render(<Footer />);
    const amounts = [...container.querySelectorAll("[data-price-currency]")].map(
      (el) => el.textContent,
    );
    expect(amounts).toEqual(["$50", "₱2,500", "€45", "£40"]);
  });
});
