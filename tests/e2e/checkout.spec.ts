import { expect, test, type Page } from "@playwright/test";

async function seedCart(
  page: Page,
  items: { productId: string; color: string; quantity: number }[],
) {
  await page.goto("/");
  await page.evaluate((cart) => {
    localStorage.setItem("amp-co-cart", JSON.stringify({ state: { items: cart }, version: 1 }));
    localStorage.removeItem("amp-co-address");
  }, items);
}

const placeOrder = (page: Page) => page.getByRole("button", { name: /Place order/ });

test.describe("checkout", () => {
  test("an empty cart redirects to the cart page", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => localStorage.removeItem("amp-co-cart"));
    await page.goto("/checkout");
    await expect(page).toHaveURL(/\/cart$/);
    await expect(page.getByText("Your cart is empty")).toBeVisible();
  });

  test("submitting empty shows a focused error summary and inline errors", async ({ page }) => {
    await seedCart(page, [{ productId: "hp-studio", color: "Black", quantity: 1 }]);
    await page.goto("/checkout");
    await placeOrder(page).click();
    const summary = page.getByRole("alert").filter({ hasText: "There are 8 problems" });
    await expect(summary).toBeFocused();
    await summary.getByRole("link", { name: "Enter your barangay." }).click();
    await expect(page.getByRole("textbox", { name: "Barangay" })).toBeFocused();
    await expect(page.getByText("Enter your full name.").last()).toBeVisible();
  });

  test("errors also show when a field loses focus", async ({ page }) => {
    await seedCart(page, [{ productId: "hp-studio", color: "Black", quantity: 1 }]);
    await page.goto("/checkout");
    await page.getByRole("textbox", { name: "Email" }).fill("not-an-email");
    await page.keyboard.press("Tab");
    await expect(
      page.getByText("Enter a valid email address, like name@example.com."),
    ).toBeVisible();
  });

  test("Barangay shows only for the Philippines; the US gets a State list", async ({ page }) => {
    await seedCart(page, [{ productId: "hp-studio", color: "Black", quantity: 1 }]);
    await page.goto("/checkout");
    await expect(page.getByRole("textbox", { name: "Barangay" })).toBeVisible();
    await page.getByRole("combobox", { name: "Country" }).selectOption("US");
    await expect(page.getByRole("textbox", { name: "Barangay" })).toHaveCount(0);
    await expect(page.getByRole("combobox", { name: "State" })).toBeVisible();
    await page.getByRole("textbox", { name: "ZIP code" }).fill("1234");
    await page.keyboard.press("Tab");
    await expect(page.getByText("Enter a 5-digit ZIP code, like 10001.")).toBeVisible();
  });

  test("a valid Philippine order is placed, the cart empties and the order page opens", async ({
    page,
  }) => {
    await seedCart(page, [
      { productId: "eb-pro", color: "White", quantity: 1 },
      { productId: "sp-mini", color: "Black", quantity: 1 },
    ]);
    await page.goto("/checkout");
    await expect(page.getByText("Amount to pay on delivery")).toBeVisible();
    await page.getByRole("textbox", { name: "Full name" }).fill("Niña Santos");
    await page.getByRole("textbox", { name: "Mobile number" }).fill("0917 123 4567");
    await page.getByRole("textbox", { name: "Email" }).fill("nina@example.ph");
    await page.getByRole("textbox", { name: "Address line 1" }).fill("12 Mabini Street");
    await page.getByRole("textbox", { name: "Barangay" }).fill("San Antonio");
    await page.getByRole("textbox", { name: "City or municipality" }).fill("Pasig");
    await page.getByRole("textbox", { name: "Province" }).fill("Metro Manila");
    await page.getByRole("textbox", { name: "Postal code" }).fill("1605");
    await page
      .getByRole("textbox", { name: /Landmark/ })
      .fill("Blue gate beside the sari-sari store");
    await placeOrder(page).click();
    await expect(page.getByRole("alert").filter({ hasText: "problem" })).toHaveCount(0);
    // Without Supabase keys the dev server keeps orders in memory (src/lib/order-store.ts).
    await expect(page).toHaveURL(/\/order\/AMP-\d{4}-\d{6}\?token=[0-9a-f-]{36}$/, {
      timeout: 15_000,
    });
    const savedCart = await page.evaluate(() => localStorage.getItem("amp-co-cart"));
    expect(JSON.parse(savedCart ?? "{}").state?.items ?? []).toEqual([]);
  });

  test("fits a phone screen with no console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await seedCart(page, [{ productId: "ac-cable", color: "Black", quantity: 2 }]);
    await page.goto("/checkout");
    await expect(page.getByRole("heading", { level: 1, name: "Checkout" })).toBeVisible();
    await expect(placeOrder(page)).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
});
