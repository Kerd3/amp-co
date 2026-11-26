import { expect, test } from "@playwright/test";

test.describe("product page", () => {
  test("opens from a shop card and shows gallery, price, colours, stock and specs", async ({
    page,
  }) => {
    await page.goto("/shop?category=headphones");
    await page.getByRole("link", { name: "Studio ANC Headphones" }).click();
    // Generous timeout: the dev server compiles the route on its first visit.
    await expect(page).toHaveURL(/\/product\/studio-anc-headphones$/, { timeout: 20_000 });
    await expect(page).toHaveTitle("Studio ANC Headphones | Amp & Co.");
    await expect(
      page.getByRole("heading", { level: 1, name: "Studio ANC Headphones" }),
    ).toBeVisible();
    await expect(page.getByRole("img", { name: /in Black, front view/ })).toBeVisible();
    await expect(
      page.getByRole("group", { name: "Product images" }).getByRole("button"),
    ).toHaveCount(3);
    await expect(page.getByText("In stock", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Specifications" })).toBeVisible();
    await expect(page.getByText("Bluetooth 5.3, multipoint")).toBeVisible();
    await expect(
      page.getByRole("region", { name: "You might also like" }).locator("article"),
    ).toHaveCount(4);
  });

  test("arrow keys move between colours and swap the images", async ({ page }) => {
    await page.goto("/product/studio-anc-headphones");
    await page.getByRole("radio", { name: "Black" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("radio", { name: "White" })).toBeChecked();
    await expect(page.getByRole("img", { name: /in White, front view/ })).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("radio", { name: "Blue" })).toBeChecked();
    await expect(page.getByText("Only 3 left")).toBeVisible();
  });

  test("quantity stops at the stock limit", async ({ page }) => {
    await page.goto("/product/studio-anc-headphones");
    // The radio is visually hidden; shoppers click its swatch label.
    await page
      .locator("label")
      .filter({ has: page.getByRole("radio", { name: "Blue" }) })
      .click();
    await expect(page.getByRole("radio", { name: "Blue" })).toBeChecked();
    const increase = page.getByRole("button", { name: "Increase quantity" });
    await increase.click();
    await increase.click();
    await expect(page.getByRole("spinbutton", { name: "Quantity" })).toHaveValue("3");
    await expect(increase).toBeDisabled();
  });

  test("a sold-out product shows Sold out and cannot be added", async ({ page }) => {
    await page.goto("/product/pulse-band");
    await expect(page.getByText("Sold out", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Add to cart" })).toBeDisabled();
    await expect(page.getByText("Sold out in every colour for now.")).toBeVisible();
  });

  test("an unknown product returns 404", async ({ page }) => {
    const response = await page.goto("/product/does-not-exist");
    expect(response?.status()).toBe(404);
  });

  test("fits the screen with no console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.goto("/product/20000mah-power-bank");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("20,000mAh Power Bank");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
});
