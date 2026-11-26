import { expect, test, type Page } from "@playwright/test";

/** Places a real order through the checkout (in-memory store without Supabase keys). */
async function placeOrder(page: Page) {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem(
      "amp-co-cart",
      JSON.stringify({
        state: {
          items: [
            { productId: "hp-studio", color: "Black", quantity: 1 },
            { productId: "sp-mini", color: "Blue", quantity: 2 },
          ],
        },
        version: 1,
      }),
    );
    localStorage.setItem(
      "amp-co-currency",
      JSON.stringify({ state: { currency: "PHP" }, version: 0 }),
    );
  });
  await page.goto("/checkout");
  await page.getByRole("textbox", { name: "Full name" }).fill("Niña Santos");
  await page.getByRole("textbox", { name: "Mobile number" }).fill("0917 123 4567");
  await page.getByRole("textbox", { name: "Email" }).fill("nina@example.ph");
  await page.getByRole("textbox", { name: "Address line 1" }).fill("12 Mabini Street");
  await page.getByRole("textbox", { name: "Barangay" }).fill("San Antonio");
  await page.getByRole("textbox", { name: "City or municipality" }).fill("Pasig");
  await page.getByRole("textbox", { name: "Province" }).fill("Metro Manila");
  await page.getByRole("textbox", { name: "Postal code" }).fill("1605");
  await page.getByRole("button", { name: /Place order/ }).click();
  await expect(page).toHaveURL(/\/order\/AMP-\d{4}-\d{6}\?token=[0-9a-f-]{36}$/, {
    timeout: 20_000,
  });
  return new URL(page.url());
}

test.describe("order confirmation", () => {
  test("shows the order after checkout and still after a refresh", async ({ page }) => {
    const url = await placeOrder(page);
    const orderId = url.pathname.split("/").at(-1)!;

    const heading = page.getByRole("heading", { level: 1, name: /Thank you, Niña!/ });
    await expect(heading).toBeVisible();
    const status = page.getByRole("region", { name: "Order status" });
    await expect(status).toContainText(orderId);
    await expect(status).toContainText("Pending confirmation");
    // ₱4,999 + 2 × ₱999 = ₱6,997; 10% bundle = ₱700; free shipping.
    await expect(status).toContainText("₱6,297");
    await expect(page.getByRole("region", { name: "Delivery address" })).toContainText(
      "Barangay San Antonio",
    );
    await expect(page.getByRole("button", { name: "Cart, 0 items" })).toBeVisible();

    await page.reload();
    await expect(heading).toBeVisible();
    await expect(status).toContainText(orderId);
  });

  test("switching currency does not change a placed order", async ({ page }) => {
    await placeOrder(page);
    const status = page.getByRole("region", { name: "Order status" });
    await expect(status).toContainText("₱6,297");
    await page.getByRole("combobox", { name: "Currency" }).selectOption("USD");
    await expect(status).toContainText("₱6,297");
    await expect(status).not.toContainText("$");
  });

  test("the order is hidden without its private token", async ({ page }) => {
    const url = await placeOrder(page);
    for (const search of ["", "?token=00000000-0000-4000-8000-000000000000", "?token=x"]) {
      await page.goto(`${url.pathname}${search}`);
      await expect(
        page.getByRole("heading", { level: 1, name: "We can't find that order" }),
      ).toBeVisible();
      await expect(page.getByText("Niña")).toHaveCount(0);
      await expect(page.getByRole("link", { name: "Shop all products" })).toHaveAttribute(
        "href",
        "/shop",
      );
    }
  });

  test("an unknown order number shows the friendly not-found page", async ({ page }) => {
    await page.goto("/order/AMP-2099-999999?token=00000000-0000-4000-8000-000000000000");
    await expect(
      page.getByRole("heading", { level: 1, name: "We can't find that order" }),
    ).toBeVisible();
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  });

  test("the confirmation fits a phone screen with no console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await placeOrder(page);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
});

test.describe("404 pages", () => {
  test("an unknown product returns 404 with a friendly page and a Shop link", async ({ page }) => {
    const response = await page.goto("/product/does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { level: 1, name: "This product isn't in our shop" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Shop all products" })).toHaveAttribute(
      "href",
      "/shop",
    );
  });

  test("an unknown address returns 404 with a friendly page", async ({ page }) => {
    const response = await page.goto("/no-such-page");
    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole("heading", { level: 1, name: "We can't find that page" }),
    ).toBeVisible();
    await expect(page).toHaveTitle("Page not found | Amp & Co.");
  });
});
