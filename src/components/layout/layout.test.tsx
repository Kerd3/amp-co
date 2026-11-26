import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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
    expect(screen.getByRole("link", { name: "Cart, 0 items" })).toHaveAttribute("href", "/cart");
  });
});

describe("CartButton", () => {
  it("names the item count for screen readers", () => {
    expect(cartLabel(0)).toBe("Cart, 0 items");
    expect(cartLabel(1)).toBe("Cart, 1 item");
    expect(cartLabel(4)).toBe("Cart, 4 items");
  });

  it("shows a badge only when the cart has items", () => {
    const { rerender } = render(<CartButton count={0} />);
    expect(screen.getByRole("link").textContent).toBe("");
    rerender(<CartButton count={3} />);
    expect(screen.getByRole("link", { name: "Cart, 3 items" })).toHaveTextContent("3");
    rerender(<CartButton count={120} />);
    expect(screen.getByRole("link")).toHaveTextContent("99+");
  });
});

describe("Footer", () => {
  it("lists shop links and the store promises", () => {
    render(<Footer />);
    const shopNav = screen.getByRole("navigation", { name: "Shop" });
    expect(within(shopNav).getByRole("link", { name: "Cart" })).toHaveAttribute("href", "/cart");
    expect(screen.getByText("Pay with cash on delivery")).toBeInTheDocument();
    expect(screen.getByText("1-year warranty on every product")).toBeInTheDocument();
    expect(screen.getByText("30-day returns")).toBeInTheDocument();
  });

  it("shows the free-shipping threshold in every currency for the CSS switch", () => {
    const { container } = render(<Footer />);
    const amounts = [...container.querySelectorAll("[data-price-currency]")].map(
      (el) => el.textContent,
    );
    expect(amounts).toEqual(["$50", "₱2,500", "€45", "£40"]);
  });
});
