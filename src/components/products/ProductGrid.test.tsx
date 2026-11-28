import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PRODUCTS } from "@/data/products";
import { ProductGrid } from "./ProductGrid";

const items = PRODUCTS.slice(0, 6).map((product) => ({
  product,
  image: product.colors[0].images[0],
}));

const loadingOf = () => screen.getAllByRole("img").map((img) => img.getAttribute("loading"));

describe("ProductGrid", () => {
  it("loads every photo lazily by default", () => {
    render(<ProductGrid items={items} />);
    expect(loadingOf()).toEqual(Array(6).fill("lazy"));
  });

  it("loads the first eagerCount photos immediately and the rest lazily", () => {
    render(<ProductGrid items={items} eagerCount={4} />);
    expect(loadingOf()).toEqual(["eager", "eager", "eager", "eager", "lazy", "lazy"]);
  });
});
