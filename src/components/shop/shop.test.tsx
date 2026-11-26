import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { ProductCardData } from "@/components/products/ProductCard";
import { PRODUCTS } from "@/data/products";
import { useCurrencyStore } from "@/lib/currency-store";
import { ShopBrowser } from "./ShopBrowser";

// Next.js keeps useSearchParams in sync with history.pushState/replaceState.
// This stand-in does the same in jsdom.
vi.mock("next/navigation", async () => {
  const { useSyncExternalStore } = await import("react");
  const subscribe = (onChange: () => void) => {
    window.addEventListener("test:urlchange", onChange);
    window.addEventListener("popstate", onChange);
    return () => {
      window.removeEventListener("test:urlchange", onChange);
      window.removeEventListener("popstate", onChange);
    };
  };
  return {
    useSearchParams: () => {
      const search = useSyncExternalStore(subscribe, () => window.location.search);
      return new URLSearchParams(search);
    },
  };
});

const originalPush = window.history.pushState.bind(window.history);
const originalReplace = window.history.replaceState.bind(window.history);
const pushSpy = vi.fn();
const replaceSpy = vi.fn();

beforeAll(() => {
  window.history.pushState = (...args: Parameters<History["pushState"]>) => {
    pushSpy(args[2]);
    originalPush(...args);
    window.dispatchEvent(new Event("test:urlchange"));
  };
  window.history.replaceState = (...args: Parameters<History["replaceState"]>) => {
    replaceSpy(args[2]);
    originalReplace(...args);
    window.dispatchEvent(new Event("test:urlchange"));
  };
});

afterAll(() => {
  window.history.pushState = originalPush;
  window.history.replaceState = originalReplace;
});

beforeEach(() => {
  originalReplace(null, "", "/shop");
  pushSpy.mockClear();
  replaceSpy.mockClear();
  useCurrencyStore.setState({ currency: "USD" });
});

const items: ProductCardData[] = PRODUCTS.map((product) => ({ product, image: null }));

const shownNames = () =>
  screen.getAllByRole("article").map((article) => within(article).getByRole("heading").textContent);

const sortSelect = () => screen.getByRole("combobox", { name: "Sort by" });

describe("ShopBrowser", () => {
  it("shows every product, newest first, by default", () => {
    render(<ShopBrowser items={items} />);
    expect(screen.getByRole("heading", { level: 1, name: "All products" })).toBeInTheDocument();
    expect(shownNames()).toHaveLength(11);
    expect(shownNames()[0]).toBe("Mini Speaker");
    expect(sortSelect()).toHaveValue("newest");
    expect(screen.getByRole("status")).toHaveTextContent("Showing 11 products");
  });

  it("opens on the category and sort in the URL, as the header links do", () => {
    originalReplace(null, "", "/shop?category=speakers&sort=price-desc");
    render(<ShopBrowser items={items} />);
    expect(screen.getByRole("heading", { level: 1, name: "Speakers" })).toBeInTheDocument();
    expect(shownNames()).toEqual(["Tower Speaker (waterproof)", "Mini Speaker"]);
    expect(sortSelect()).toHaveValue("price-desc");
    expect(screen.getByRole("button", { name: "Speakers, 2 products" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("falls back to defaults for unknown URL values", () => {
    originalReplace(null, "", "/shop?category=laptops&sort=popular");
    render(<ShopBrowser items={items} />);
    expect(screen.getByRole("heading", { level: 1, name: "All products" })).toBeInTheDocument();
    expect(sortSelect()).toHaveValue("newest");
  });

  it("filters by category with a new history entry and no reload", async () => {
    const user = userEvent.setup();
    render(<ShopBrowser items={items} />);
    await user.click(screen.getByRole("button", { name: "Earbuds, 2 products" }));
    expect(pushSpy).toHaveBeenCalledWith("/shop?category=earbuds");
    expect(window.location.search).toBe("?category=earbuds");
    expect(screen.getByRole("heading", { level: 1, name: "Earbuds" })).toBeInTheDocument();
    expect(shownNames()).toEqual(["Air Buds Pro (ANC)", "Air Buds Basic"]);
    expect(screen.getByRole("status")).toHaveTextContent("Showing 2 products in Earbuds");
  });

  it("sorts in place, replacing the history entry and keeping the category", async () => {
    const user = userEvent.setup();
    originalReplace(null, "", "/shop?category=accessories");
    render(<ShopBrowser items={items} />);
    await user.selectOptions(sortSelect(), "price-asc");
    expect(replaceSpy).toHaveBeenCalledWith("/shop?category=accessories&sort=price-asc");
    expect(pushSpy).not.toHaveBeenCalled();
    expect(shownNames()).toEqual([
      "USB-C Braided Cable (1 m)",
      "65W GaN Charger",
      "20,000mAh Power Bank",
    ]);
  });

  it("offers newest, price, A to Z and in stock first", () => {
    render(<ShopBrowser items={items} />);
    expect(
      within(sortSelect())
        .getAllByRole("option")
        .map((o) => o.textContent),
    ).toEqual([
      "Newest",
      "Price: low to high",
      "Price: high to low",
      "Name: A to Z",
      "In stock first",
    ]);
  });

  it("puts the sold-out product last with in stock first", async () => {
    const user = userEvent.setup();
    render(<ShopBrowser items={items} />);
    await user.selectOptions(sortSelect(), "in-stock");
    expect(shownNames().at(-1)).toBe("Pulse Band");
  });

  it("drops default values from the URL when going back to All", async () => {
    const user = userEvent.setup();
    originalReplace(null, "", "/shop?category=wearables");
    render(<ShopBrowser items={items} />);
    await user.click(screen.getByRole("button", { name: "All, 11 products" }));
    expect(pushSpy).toHaveBeenCalledWith("/shop");
  });

  it("shows a message and a way back for an empty category", async () => {
    const user = userEvent.setup();
    originalReplace(null, "", "/shop?category=wearables");
    render(<ShopBrowser items={items.filter((i) => i.product.category !== "wearables")} />);
    expect(screen.getByText("No wearables to show yet.")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("No products in Wearables");
    await user.click(screen.getByRole("button", { name: "Show all products" }));
    expect(shownNames()).toHaveLength(9);
  });
});
