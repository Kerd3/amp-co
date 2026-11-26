import { beforeEach, describe, expect, it } from "vitest";
import { CURRENCY_STORAGE_KEY, useCurrencyStore } from "./currency-store";
import { CURRENCY_INIT_SCRIPT } from "./currency-script";

const saved = (currency: unknown) => JSON.stringify({ state: { currency }, version: 0 });

beforeEach(() => {
  window.localStorage.clear();
  useCurrencyStore.setState({ currency: "USD" });
  document.documentElement.dataset.currency = "USD";
});

describe("currency store", () => {
  it("starts in USD", () => {
    expect(useCurrencyStore.getState().currency).toBe("USD");
  });

  it("switching updates the state, the saved choice and <html data-currency>", () => {
    useCurrencyStore.getState().setCurrency("EUR");
    expect(useCurrencyStore.getState().currency).toBe("EUR");
    expect(document.documentElement.dataset.currency).toBe("EUR");
    const stored = JSON.parse(window.localStorage.getItem(CURRENCY_STORAGE_KEY)!);
    expect(stored.state).toEqual({ currency: "EUR" });
  });

  it("restores a saved currency on rehydrate", async () => {
    window.localStorage.setItem(CURRENCY_STORAGE_KEY, saved("PHP"));
    await useCurrencyStore.persist.rehydrate();
    expect(useCurrencyStore.getState().currency).toBe("PHP");
    expect(document.documentElement.dataset.currency).toBe("PHP");
  });

  it.each([
    ["an unknown currency", saved("JPY")],
    ["a non-string currency", saved(42)],
    ["corrupted JSON", "{not json"],
    ["a wrong shape", JSON.stringify(["PHP"])],
  ])("falls back to USD for %s", async (_label, raw) => {
    window.localStorage.setItem(CURRENCY_STORAGE_KEY, raw);
    await expect(useCurrencyStore.persist.rehydrate()).resolves.not.toThrow();
    expect(useCurrencyStore.getState().currency).toBe("USD");
    expect(document.documentElement.dataset.currency).toBe("USD");
  });
});

describe("pre-paint currency script", () => {
  const run = () => new Function(CURRENCY_INIT_SCRIPT)();

  it("applies a saved currency to <html>", () => {
    window.localStorage.setItem(CURRENCY_STORAGE_KEY, saved("GBP"));
    run();
    expect(document.documentElement.dataset.currency).toBe("GBP");
  });

  it("reads the same format the store writes", () => {
    useCurrencyStore.getState().setCurrency("PHP");
    document.documentElement.dataset.currency = "USD";
    run();
    expect(document.documentElement.dataset.currency).toBe("PHP");
  });

  it.each([
    ["nothing saved", null],
    ["an unknown currency", saved("JPY")],
    ["corrupted JSON", "{not json"],
  ])("keeps USD with %s", (_label, raw) => {
    if (raw !== null) window.localStorage.setItem(CURRENCY_STORAGE_KEY, raw);
    expect(run).not.toThrow();
    expect(document.documentElement.dataset.currency).toBe("USD");
  });
});
