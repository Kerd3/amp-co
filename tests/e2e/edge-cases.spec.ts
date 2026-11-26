import { expect, test, type Page } from "@playwright/test";

/** Spec "Edge cases" and acceptance criteria that need a real browser. */

test.describe.configure({ timeout: 90_000 });

async function seed(page: Page, items: unknown[], currency = "USD") {
  await page.goto("/");
  await page.evaluate(
    ([cart, cur]) => {
      localStorage.setItem("amp-co-cart", JSON.stringify({ state: { items: cart }, version: 1 }));
      localStorage.setItem(
        "amp-co-currency",
        JSON.stringify({ state: { currency: cur }, version: 0 }),
      );
      localStorage.removeItem("amp-co-address");
    },
    [items, currency] as const,
  );
}

async function fillPhilippineForm(page: Page) {
  const field = (name: string) => page.getByRole("textbox", { name });
  await field("Full name").fill("Niña Santos");
  await field("Mobile number").fill("0917 123 4567");
  await field("Email").fill("nina@example.ph");
  await field("Address line 1").fill("12 Mabini Street");
  await field("Barangay").fill("San Antonio");
  await field("City or municipality").fill("Pasig");
  await field("Province").fill("Metro Manila");
  await field("Postal code").fill("1605");
}

const ORDER_URL = /\/order\/(AMP-\d{4}-\d{6})\?token=[0-9a-f-]{36}$/;

test("landing page shows every section and links to the shop, categories and products", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { level: 1, name: "Sound that fits your day." }),
  ).toBeVisible();
  for (const name of [
    "Our promise",
    "Shop by category",
    "Featured products",
    "Save 10% when you pair your sound.",
    "Hear about new gear first.",
  ]) {
    await expect(page.getByRole("region", { name })).toBeVisible();
  }
  await expect(
    page.getByRole("main").getByRole("link", { name: "Shop all products" }),
  ).toHaveAttribute("href", "/shop");
  await expect(page.getByRole("link", { name: "Headphones, 2 products" })).toHaveAttribute(
    "href",
    "/shop?category=headphones",
  );
  const featured = page.getByRole("region", { name: "Featured products" });
  await featured.getByRole("link", { name: "Pulse Smartwatch" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Pulse Smartwatch" })).toBeVisible({
    timeout: 20_000,
  });
  await page.goBack();
  await page.getByRole("link", { name: "Speakers, 2 products" }).click();
  await expect(page).toHaveURL(/\/shop\?category=speakers$/);
  await expect(page.getByRole("heading", { level: 1, name: "Speakers" })).toBeVisible();
});

test("switching currency during checkout saves the order in the currency shown", async ({
  page,
}) => {
  await seed(page, [{ productId: "hp-studio", color: "Black", quantity: 1 }], "USD");
  await page.goto("/checkout");
  await expect(page.getByRole("button", { name: "Place order ($89)" })).toBeVisible();
  await fillPhilippineForm(page);
  await page.getByRole("combobox", { name: "Currency" }).selectOption("GBP");
  await expect(page.getByRole("button", { name: "Place order (£75)" })).toBeVisible();
  await page.getByRole("button", { name: "Place order (£75)" }).click();
  await expect(page).toHaveURL(ORDER_URL, { timeout: 20_000 });
  await expect(page.getByRole("region", { name: "Order status" })).toContainText("£75");
});

test("a lost reply on Place order keeps the form, and the retry returns the same order", async ({
  page,
}) => {
  await seed(page, [{ productId: "ac-powerbank", color: "White", quantity: 1 }], "PHP");
  await page.goto("/checkout");
  await fillPhilippineForm(page);

  // Let the first order reach the server, then drop its reply so the browser
  // sees a network error even though the order was saved.
  let firstOrderId: string | null = null;
  await page.route("**/checkout", async (route) => {
    const request = route.request();
    if (request.method() === "POST" && request.headers()["next-action"] && !firstOrderId) {
      const response = await route.fetch();
      firstOrderId = (await response.text()).match(/AMP-\d{4}-\d{6}/)?.[0] ?? "unknown";
      await route.abort("failed");
      return;
    }
    await route.continue();
  });

  await page.getByRole("button", { name: /Place order/ }).click();
  await expect(page.getByText(/We couldn't reach the store/)).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Full name" })).toHaveValue("Niña Santos");
  expect(firstOrderId).toMatch(/^AMP-\d{4}-\d{6}$/);

  await page.getByRole("button", { name: /Place order/ }).click();
  await expect(page).toHaveURL(ORDER_URL, { timeout: 20_000 });
  const orderId = page.url().match(ORDER_URL)?.[1];
  // Same order number: the retry did not create a second order.
  expect(orderId).toBe(firstOrderId);
});

test("a saved cart is brought in line with the catalog, with a notice", async ({ page }) => {
  // Written before any page script runs, so /cart is the first page to see this cart
  // (seeding from another page lets that page fix the cart and show the notices first).
  await page.addInitScript(() => {
    localStorage.setItem(
      "amp-co-cart",
      JSON.stringify({
        state: {
          items: [
            { productId: "hp-studio", color: "Blue", quantity: 9 },
            { productId: "retired-product", color: "Black", quantity: 1 },
          ],
        },
        version: 1,
      }),
    );
  });
  await page.goto("/cart");
  await expect(
    page.getByText("Only 3 of Studio ANC Headphones (Blue) left, so we lowered the quantity."),
  ).toBeVisible();
  await expect(
    page.getByText("An item in your cart is no longer sold, so we removed it."),
  ).toBeVisible();
  await expect(
    page.getByRole("spinbutton", { name: "Quantity, Studio ANC Headphones (Blue)" }),
  ).toHaveValue("3");
  await expect(page.getByRole("button", { name: "Cart, 3 items" })).toBeVisible();
});
