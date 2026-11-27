import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { CURRENCY_STORAGE_KEY, useCurrencyStore } from "@/lib/currency-store";
import { CurrencySelector } from "./CurrencySelector";

beforeEach(() => {
  window.localStorage.clear();
  useCurrencyStore.setState({ currency: "USD" });
  document.documentElement.dataset.currency = "USD";
});

describe("CurrencySelector", () => {
  it("has an accessible name and the four currencies", () => {
    render(<CurrencySelector />);
    const select = screen.getByRole("combobox", { name: "Currency" });
    expect(select).toHaveValue("USD");
    expect(
      within(select)
        .getAllByRole("option")
        .map((o) => o.textContent),
    ).toEqual(["USD ($)", "PHP (₱)", "EUR (€)", "GBP (£)"]);
  });

  it("switches the currency", async () => {
    const user = userEvent.setup();
    render(<CurrencySelector />);
    await user.selectOptions(screen.getByRole("combobox", { name: "Currency" }), "GBP");
    expect(useCurrencyStore.getState().currency).toBe("GBP");
    expect(document.documentElement.dataset.currency).toBe("GBP");
  });

  // Arrow-key changes on a native <select> are browser behaviour that jsdom does not
  // simulate; the end-to-end tests cover them in a real browser.
  it("is reachable with the keyboard", async () => {
    const user = userEvent.setup();
    render(<CurrencySelector />);
    await user.tab();
    expect(screen.getByRole("combobox", { name: "Currency" })).toHaveFocus();
  });

  it("shows the saved currency after the store rehydrates", async () => {
    window.localStorage.setItem(
      CURRENCY_STORAGE_KEY,
      JSON.stringify({ state: { currency: "EUR" }, version: 0 }),
    );
    render(<CurrencySelector />);
    await act(() => useCurrencyStore.persist.rehydrate());
    expect(screen.getByRole("combobox", { name: "Currency" })).toHaveValue("EUR");
  });
});
