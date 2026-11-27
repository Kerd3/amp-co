import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TOAST_DURATION_MS, showToast, useToastStore } from "@/lib/toast-store";
import { Button, ButtonLink } from "./Button";
import { Input } from "./Input";
import { Select } from "./Select";
import { Toaster } from "./Toaster";

describe("Button", () => {
  it("is a non-submitting button by default and handles clicks", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Add to cart</Button>);
    const button = screen.getByRole("button", { name: "Add to cart" });
    expect(button).toHaveAttribute("type", "button");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("disables itself and reports busy while loading, so one click places one order", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Place order
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Place order" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("renders links styled as buttons", () => {
    render(<ButtonLink href="/shop">Shop now</ButtonLink>);
    expect(screen.getByRole("link", { name: "Shop now" })).toHaveAttribute("href", "/shop");
  });
});

describe("Input", () => {
  it("labels the field and marks optional ones", () => {
    render(<Input label="Address line 2" optional />);
    expect(screen.getByLabelText("Address line 2 (optional)")).toBeInTheDocument();
  });

  it("links hint and error text and marks the field invalid", () => {
    render(<Input label="Email" hint="For your order confirmation" error="Enter a valid email" />);
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("For your order confirmation Enter a valid email");
  });

  it("is valid with no error", () => {
    render(<Input label="Full name" />);
    const input = screen.getByRole("textbox", { name: "Full name" });
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveAttribute("aria-describedby");
  });

  it("keeps a passed id", () => {
    render(<Input label="City" id="city" />);
    expect(screen.getByLabelText("City")).toHaveAttribute("id", "city");
  });
});

describe("Select", () => {
  it("labels the select and shows its error", () => {
    render(
      <Select label="Country" error="Choose a country" defaultValue="">
        <option value="">Choose</option>
        <option value="PH">Philippines</option>
      </Select>,
    );
    const select = screen.getByRole("combobox", { name: "Country" });
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select).toHaveAccessibleDescription("Choose a country");
  });
});

describe("Toaster", () => {
  beforeEach(() => {
    useToastStore.setState({ toasts: [] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("announces info toasts politely and closes them after a delay", () => {
    vi.useFakeTimers();
    render(<Toaster />);
    act(() => {
      showToast("Added to cart", "success");
    });
    expect(screen.getByRole("status")).toHaveTextContent("Added to cart");
    act(() => {
      vi.advanceTimersByTime(TOAST_DURATION_MS);
    });
    expect(screen.queryByText("Added to cart")).not.toBeInTheDocument();
  });

  it("announces errors assertively and keeps them until dismissed", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<Toaster />);
    act(() => {
      showToast("Could not place your order. Please try again.", "error");
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Could not place your order");
    act(() => {
      vi.advanceTimersByTime(TOAST_DURATION_MS * 3);
    });
    expect(screen.getByText(/Could not place your order/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Dismiss notification" }));
    expect(screen.queryByText(/Could not place your order/)).not.toBeInTheDocument();
  });

  it("keeps at most three toasts", () => {
    render(<Toaster />);
    act(() => {
      for (const n of [1, 2, 3, 4]) showToast(`Toast ${n}`);
    });
    expect(screen.queryByText("Toast 1")).not.toBeInTheDocument();
    expect(screen.getByText("Toast 4")).toBeInTheDocument();
  });
});
