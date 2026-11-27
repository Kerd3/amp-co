import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { money } from "@/lib/money";
import { Price } from "./Price";

describe("Price", () => {
  it("renders the amount in every currency, tagged for the CSS switch", () => {
    const { container } = render(<Price amount={money(89, 4999, 85, 75)} />);
    const values = [...container.querySelectorAll("[data-price-currency]")].map((el) => [
      el.getAttribute("data-price-currency"),
      el.textContent,
    ]);
    expect(values).toEqual([
      ["USD", "$89"],
      ["PHP", "₱4,999"],
      ["EUR", "€85"],
      ["GBP", "£75"],
    ]);
  });

  it("passes the class name to the wrapper", () => {
    const { container } = render(<Price amount={money(6, 349, 6, 5)} className="font-medium" />);
    expect(container.firstElementChild).toHaveClass("font-medium");
  });
});
