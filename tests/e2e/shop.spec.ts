import { expect, test, type Page } from "@playwright/test";

const productNames = (page: Page) => page.locator("main article h3").allTextContents();

test.describe("shop page", () => {
  test("lists every product, newest first, with no horizontal scroll", async ({ page }) => {
    await page.goto("/shop");
    await expect(page.getByRole("heading", { level: 1, name: "All products" })).toBeVisible();
    await expect(page.locator("main article")).toHaveCount(11);
    expect((await productNames(page))[0]).toBe("Mini Speaker");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("header category link opens the filtered shop without a full reload", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => ((window as unknown as { marker: string }).marker = "same-page"));
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Speakers" })
      .click();
    await expect(page).toHaveURL(/\/shop\?category=speakers$/);
    await expect(page.getByRole("heading", { level: 1, name: "Speakers" })).toBeVisible();
    await expect(page.locator("main article:visible")).toHaveCount(2);
    expect(await page.evaluate(() => (window as unknown as { marker?: string }).marker)).toBe(
      "same-page",
    );
  });

  test("filter pills update the grid and the Back button restores the previous filter", async ({
    page,
  }) => {
    await page.goto("/shop?category=speakers");
    await page.evaluate(() => ((window as unknown as { marker: string }).marker = "same-page"));
    await page.getByRole("button", { name: "Earbuds, 2 products" }).click();
    await expect(page).toHaveURL(/\?category=earbuds$/);
    await expect(page.getByRole("heading", { level: 1, name: "Earbuds" })).toBeVisible();
    expect(await productNames(page)).toEqual(["Air Buds Pro (ANC)", "Air Buds Basic"]);

    await page.goBack();
    await expect(page).toHaveURL(/\?category=speakers$/);
    await expect(page.getByRole("heading", { level: 1, name: "Speakers" })).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { marker?: string }).marker)).toBe(
      "same-page",
    );
  });

  test("sorting updates the URL without adding history", async ({ page }) => {
    await page.goto("/shop?category=accessories");
    const historyBefore = await page.evaluate(() => history.length);
    await page.getByLabel("Sort by").selectOption("price-asc");
    await expect(page).toHaveURL(/\?category=accessories&sort=price-asc$/);
    await expect
      .poll(() => productNames(page))
      .toEqual(["USB-C Braided Cable (1 m)", "65W GaN Charger", "20,000mAh Power Bank"]);
    expect(await page.evaluate(() => history.length)).toBe(historyBefore);
  });

  test("a full load with filters in the URL shows them", async ({ page }) => {
    await page.goto("/shop?category=headphones&sort=name-asc");
    await expect(page.getByRole("heading", { level: 1, name: "Headphones" })).toBeVisible();
    await expect(page.getByLabel("Sort by")).toHaveValue("name-asc");
    expect(await productNames(page)).toEqual(["Lite On-Ear Headphones", "Studio ANC Headphones"]);
  });

  test("unknown URL values fall back to all products", async ({ page }) => {
    await page.goto("/shop?category=nope&sort=zzz");
    await expect(page.getByRole("heading", { level: 1, name: "All products" })).toBeVisible();
    await expect(page.getByLabel("Sort by")).toHaveValue("newest");
    await expect(page.locator("main article")).toHaveCount(11);
  });

  test("in stock first puts the sold-out product last", async ({ page }) => {
    await page.goto("/shop?sort=in-stock");
    await expect.poll(async () => (await productNames(page)).at(-1)).toBe("Pulse Band");
  });

  test("price sort follows the selected currency", async ({ page }) => {
    await page.goto("/shop?category=headphones&sort=price-desc");
    await page.getByRole("combobox", { name: "Currency" }).selectOption("GBP");
    const firstPrice = page.locator("main article").first().locator('[data-price-currency="GBP"]');
    await expect(firstPrice).toBeVisible();
    await expect(firstPrice).toHaveText("£75");
  });

  test("the page loads with no console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.goto("/shop?category=wearables");
    await expect(page.getByRole("heading", { level: 1, name: "Wearables" })).toBeVisible();
    expect(errors).toEqual([]);
  });
});
