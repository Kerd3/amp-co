import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NotFoundView } from "@/components/shared/NotFoundView";
import { useCurrencyStore } from "@/lib/currency-store";
import type { Order } from "@/lib/types";
import { OrderConfirmation } from "./OrderConfirmation";

const order: Order = {
  id: "AMP-2026-000042",
  createdAt: "2026-11-26T03:00:00Z",
  currency: "PHP",
  items: [
    {
      productId: "hp-studio",
      name: "Studio ANC Headphones",
      color: "Black",
      quantity: 1,
      unitPrice: 499900,
    },
    { productId: "sp-mini", name: "Mini Speaker", color: "Blue", quantity: 2, unitPrice: 99900 },
  ],
  subtotal: 699700,
  shipping: 0,
  discount: 70000,
  total: 629700,
  customer: { fullName: "Niña Santos", phone: "+639171234567", email: "nina@example.ph" },
  address: {
    country: "PH",
    line1: "12 Mabini Street",
    barangay: "San Antonio",
    city: "Pasig",
    region: "Metro Manila",
    postalCode: "1605",
    notes: "<script>alert('x')</script> blue gate",
  },
  paymentMethod: "COD",
  status: "pending",
};

describe("OrderConfirmation", () => {
  it("thanks the shopper and shows the order number, status and amount to pay", () => {
    render(<OrderConfirmation order={order} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Thank you, Niña! Your order is placed." }),
    ).toBeInTheDocument();
    const status = screen.getByRole("region", { name: "Order status" });
    expect(status).toHaveTextContent("AMP-2026-000042");
    expect(status).toHaveTextContent("Pending confirmation");
    expect(status).toHaveTextContent("₱6,297");
  });

  it("lists items and totals in the currency the order was placed in", () => {
    useCurrencyStore.setState({ currency: "USD" });
    render(<OrderConfirmation order={order} />);
    const items = screen.getByRole("region", { name: "Items" });
    expect(within(items).getByText("Blue × 2")).toBeInTheDocument();
    expect(within(items).getByText("₱1,998")).toBeInTheDocument();
    expect(within(items).getByText("Bundle discount (10%)").nextSibling).toHaveTextContent("−₱700");
    expect(within(items).getByText("Shipping").nextSibling).toHaveTextContent("Free");
    expect(within(items).queryByText(/\$/)).not.toBeInTheDocument();
  });

  it("shows the delivery address, contact and what happens next", () => {
    render(<OrderConfirmation order={order} />);
    const address = screen.getByRole("region", { name: "Delivery address" });
    expect(address).toHaveTextContent("Barangay San Antonio");
    expect(address).toHaveTextContent("Pasig, Metro Manila");
    expect(address).toHaveTextContent("1605 Philippines");
    expect(address).toHaveTextContent("+63 917 123 4567");
    const next = screen.getByRole("region", { name: "What happens next" });
    expect(within(next).getAllByRole("listitem")).toHaveLength(3);
    expect(next).toHaveTextContent("pay the courier ₱6,297 in cash");
    expect(screen.getByRole("link", { name: "Continue shopping" })).toHaveAttribute(
      "href",
      "/shop",
    );
  });

  it("shows notes as plain text, never as HTML", () => {
    const { container } = render(<OrderConfirmation order={order} />);
    expect(container.querySelector("script")).toBeNull();
    expect(screen.getByText(/<script>alert\('x'\)<\/script> blue gate/)).toBeInTheDocument();
  });

  it("leaves out optional address parts that are empty", () => {
    const us: Order = {
      ...order,
      currency: "USD",
      address: {
        country: "US",
        line1: "1 Main St",
        city: "Austin",
        region: "TX",
        postalCode: "73301",
      },
    };
    render(<OrderConfirmation order={us} />);
    const address = screen.getByRole("region", { name: "Delivery address" });
    expect(address).not.toHaveTextContent("Barangay");
    expect(address).toHaveTextContent("73301 United States");
    expect(screen.queryByText("Delivery notes:")).not.toBeInTheDocument();
  });
});

describe("NotFoundView", () => {
  it("explains the problem and links back to the shop and home", () => {
    render(<NotFoundView title="We can't find that order" message="Check the link." />);
    expect(
      screen.getByRole("heading", { level: 1, name: "We can't find that order" }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Shop all products" })).toHaveAttribute(
      "href",
      "/shop",
    );
    expect(screen.getByRole("link", { name: "Go to the home page" })).toHaveAttribute("href", "/");
  });
});
