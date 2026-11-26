import { render, screen, within } from "@testing-library/react";
import { useState } from "react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getProductById } from "@/data/products";
import { useCartStore } from "@/lib/cart-store";
import { useToastStore } from "@/lib/toast-store";
import type { Product } from "@/lib/types";
import { ProductView } from "./ProductView";
import { QuantityStepper } from "./QuantityStepper";

/** Studio ANC Headphones with White sold out and Blue down to 3. */
const studio: Product = {
  ...getProductById("hp-studio")!,
  colors: getProductById("hp-studio")!.colors.map((c) => ({
    ...c,
    stock: c.name === "White" ? 0 : c.name === "Blue" ? 3 : c.stock,
  })),
};
const noImages = (product: Product) =>
  Object.fromEntries(product.colors.map((c) => [c.name, [null, null, null]]));

const renderView = (product = studio, onAddToCart = vi.fn()) => {
  render(
    <ProductView
      product={product}
      categoryName="Headphones"
      images={noImages(product)}
      onAddToCart={onAddToCart}
    />,
  );
  return onAddToCart;
};

const addButton = () => screen.getByRole("button", { name: "Add to cart" });
const quantityInput = () => screen.getByRole("spinbutton", { name: "Quantity" });

beforeEach(() => {
  useToastStore.setState({ toasts: [] });
});

describe("ProductView", () => {
  it("shows the name, price, colours, stock and quantity", () => {
    renderView();
    expect(screen.getByRole("heading", { level: 1, name: "Studio ANC Headphones" })).toBeVisible();
    const colours = screen.getByRole("group", { name: /Colour/ });
    expect(
      within(colours)
        .getAllByRole("radio")
        .map((r) => r.getAttribute("value")),
    ).toEqual(["Black", "White", "Blue"]);
    expect(screen.getByRole("radio", { name: "Black" })).toBeChecked();
    expect(screen.getByText("In stock")).toBeInTheDocument();
    expect(quantityInput()).toHaveValue(1);
    expect(addButton()).toBeEnabled();
  });

  it("swaps the images when a colour is picked", async () => {
    const user = userEvent.setup();
    renderView();
    expect(
      screen.getByRole("img", { name: "Studio ANC Headphones in Black, front view" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Blue" }));
    expect(
      screen.getByRole("img", { name: "Studio ANC Headphones in Blue, front view" }),
    ).toBeInTheDocument();
  });

  it("shows other views from the thumbnails, and goes back to the front view on a colour change", async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole("button", { name: "Show detail view" }));
    expect(screen.getByRole("button", { name: "Show detail view" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("img", { name: /Black, detail view/ })).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "Blue" }));
    expect(screen.getByRole("img", { name: /Blue, front view/ })).toBeInTheDocument();
  });

  it("marks a sold-out colour and disables Add to cart", async () => {
    const user = userEvent.setup();
    renderView();
    const white = screen.getByRole("radio", { name: "White, sold out" });
    await user.click(white);
    expect(white).toBeChecked();
    expect(screen.getByText("Sold out")).toBeInTheDocument();
    expect(addButton()).toBeDisabled();
    expect(quantityInput()).toBeDisabled();
    expect(screen.getByText("This colour is sold out. Pick another colour above.")).toBeVisible();
  });

  it("opens on a colour in stock and explains when everything is sold out", () => {
    renderView(getProductById("wr-band")!);
    expect(addButton()).toBeDisabled();
    expect(screen.getByText("Sold out in every colour for now.")).toBeVisible();
  });

  it("warns when stock is low and caps the quantity at the stock", async () => {
    const user = userEvent.setup();
    renderView();
    await user.click(screen.getByRole("button", { name: "Increase quantity" }));
    await user.click(screen.getByRole("button", { name: "Increase quantity" }));
    await user.click(screen.getByRole("button", { name: "Increase quantity" }));
    await user.click(screen.getByRole("button", { name: "Increase quantity" }));
    expect(quantityInput()).toHaveValue(5);
    await user.click(screen.getByRole("radio", { name: "Blue" }));
    expect(screen.getByText("Only 3 left")).toBeInTheDocument();
    expect(quantityInput()).toHaveValue(3);
    expect(screen.getByRole("button", { name: "Increase quantity" })).toBeDisabled();
  });

  it("adds the chosen colour and quantity", async () => {
    const user = userEvent.setup();
    const onAdd = renderView();
    await user.click(screen.getByRole("radio", { name: "Blue" }));
    await user.click(screen.getByRole("button", { name: "Increase quantity" }));
    await user.click(addButton());
    expect(onAdd).toHaveBeenCalledWith({ productId: "hp-studio", color: "Blue", quantity: 2 });
  });

  it("adds to the cart store and opens the mini cart by default", async () => {
    const user = userEvent.setup();
    useCartStore.setState({ items: [], miniCartOpen: false });
    render(<ProductView product={studio} categoryName="Headphones" images={noImages(studio)} />);
    await user.click(screen.getByRole("button", { name: "Increase quantity" }));
    await user.click(addButton());
    expect(useCartStore.getState().items).toEqual([
      { productId: "hp-studio", color: "Black", quantity: 2 },
    ]);
    expect(useCartStore.getState().miniCartOpen).toBe(true);
    expect(useToastStore.getState().toasts).toEqual([]);
  });

  it("explains when the cart already holds all the stock", async () => {
    const user = userEvent.setup();
    // The real catalog has 3 Blue Studio headphones; the cart already holds all 3.
    useCartStore.setState({
      items: [{ productId: "hp-studio", color: "Blue", quantity: 3 }],
      miniCartOpen: false,
    });
    const real = getProductById("hp-studio")!;
    render(<ProductView product={real} categoryName="Headphones" images={noImages(real)} />);
    await user.click(screen.getByRole("radio", { name: "Blue" }));
    await user.click(addButton());
    expect(useCartStore.getState().items[0].quantity).toBe(3);
    expect(useCartStore.getState().miniCartOpen).toBe(false);
    expect(useToastStore.getState().toasts[0]?.message).toBe(
      "Your cart already has all we have in stock of this colour.",
    );
  });
});

describe("QuantityStepper", () => {
  const Harness = ({ max = 10 }: { max?: number }) => {
    const [value, setValue] = useState(1);
    return <QuantityStepper value={value} max={max} onChange={setValue} />;
  };

  it("cannot go below 1", () => {
    render(<Harness />);
    expect(screen.getByRole("button", { name: "Decrease quantity" })).toBeDisabled();
  });

  it("clamps a typed value when the field loses focus", async () => {
    const user = userEvent.setup();
    render(<Harness max={4} />);
    await user.clear(quantityInput());
    await user.type(quantityInput(), "40");
    await user.tab();
    expect(quantityInput()).toHaveValue(4);
    await user.clear(quantityInput());
    await user.type(quantityInput(), "0{Enter}");
    expect(quantityInput()).toHaveValue(1);
  });
});
