import { expect, test, type Page } from "@playwright/test";

const cartButton = (page: Page) => page.getByRole("button", { name: /^Cart, \d+ items?$/ });
const miniCart = (page: Page) => page.getByRole("dialog", { name: /Your cart/ });

async function addFromProductPage(page: Page, slug: string) {
  await page.goto(`/product/${slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // Wait until the saved cart has loaded so the header count is real.
  await expect(cartButton(page)).toBeVisible();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(miniCart(page)).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.removeItem("amp-co-cart"));
});

test.describe("cart", () => {
  test("Add to cart opens the mini cart and updates the header count", async ({ page }) => {
    await addFromProductPage(page, "studio-anc-headphones");
    await expect(miniCart(page).getByRole("link", { name: "Studio ANC Headphones" })).toBeVisible();
    await expect(miniCart(page).getByText("(1 item)")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(miniCart(page)).toBeHidden();
    await expect(page.getByRole("button", { name: "Cart, 1 item" })).toBeVisible();
  });

  test("adding the same product and colour again raises the quantity, not the line count", async ({
    page,
  }) => {
    await addFromProductPage(page, "mini-speaker");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Add to cart" }).click();
    await expect(miniCart(page).locator("li")).toHaveCount(1);
    await expect(miniCart(page).getByRole("spinbutton")).toHaveValue("2");
    await expect(miniCart(page).getByText("(2 items)")).toBeVisible();
  });

  test("the mini cart traps focus, closes with Escape and returns focus to the cart button", async ({
    page,
  }) => {
    await page.goto("/shop");
    await expect(cartButton(page)).toBeVisible();
    await cartButton(page).click();
    await expect(miniCart(page)).toBeVisible();
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      const insideDialog = await page.evaluate(() => !!document.activeElement?.closest("dialog"));
      expect(insideDialog).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(miniCart(page)).toBeHidden();
    await expect(cartButton(page)).toBeFocused();
  });

  test("the cart survives a refresh", async ({ page }) => {
    await addFromProductPage(page, "65w-gan-charger");
    await page.goto("/cart");
    await expect(page.getByRole("link", { name: "65W GaN Charger" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("link", { name: "65W GaN Charger" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Cart, 1 item" })).toBeVisible();
  });

  test("the cart page changes quantities, removes lines and shows the empty state", async ({
    page,
  }) => {
    await addFromProductPage(page, "usb-c-braided-cable");
    await page.goto("/cart");
    const summary = page.getByRole("region", { name: "Order summary" });
    await expect(summary).toContainText("Add $44 more for free shipping.");
    await page
      .getByRole("button", { name: "Increase quantity of USB-C Braided Cable (1 m) (Black)" })
      .click();
    await expect(summary).toContainText("$12");
    await page.getByRole("button", { name: "Remove USB-C Braided Cable (1 m) (Black)" }).click();
    await expect(page.getByText("Your cart is empty")).toBeVisible();
    await expect(page.getByRole("link", { name: "Start shopping" })).toHaveAttribute(
      "href",
      "/shop",
    );
  });

  test("headphones plus a speaker get the bundle discount and free shipping", async ({ page }) => {
    await addFromProductPage(page, "studio-anc-headphones");
    await addFromProductPage(page, "mini-speaker");
    await page.goto("/cart");
    const summary = page.getByRole("region", { name: "Order summary" });
    await expect(summary).toContainText("Bundle discount (10%)");
    await expect(summary).toContainText("−$11");
    await expect(summary).toContainText("Free");
    await expect(summary).toContainText("$96");
  });

  test("a tampered cart in storage resets to empty instead of crashing", async ({ page }) => {
    await page.evaluate(() =>
      localStorage.setItem(
        "amp-co-cart",
        JSON.stringify({ state: { items: [{ productId: "<script>", quantity: "lots" }] } }),
      ),
    );
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/cart");
    await expect(page.getByText("Your cart is empty")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("a sold-out item blocks checkout until it is removed", async ({ page }) => {
    await page.evaluate(() =>
      localStorage.setItem(
        "amp-co-cart",
        JSON.stringify({
          state: {
            items: [
              { productId: "wr-band", color: "Black", quantity: 1 },
              { productId: "ac-cable", color: "Black", quantity: 1 },
            ],
          },
          version: 1,
        }),
      ),
    );
    await page.goto("/cart");
    await expect(page.getByText("No longer available", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Checkout" })).toBeDisabled();
    await page.getByRole("button", { name: "Remove Pulse Band (Black)" }).click();
    await expect(page.getByRole("link", { name: "Checkout" })).toBeVisible();
  });

  test("the cart page fits a phone screen", async ({ page }) => {
    await addFromProductPage(page, "20000mah-power-bank");
    await page.goto("/cart");
    await expect(page.getByRole("link", { name: "20,000mAh Power Bank" })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
