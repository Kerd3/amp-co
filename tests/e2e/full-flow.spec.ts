import { expect, test, type Page } from "@playwright/test";

/**
 * Build step 12: the whole shopping flow, by clicking like a shopper, in each
 * of the four currencies. Runs in both Playwright projects (desktop and 360px).
 * Without Supabase keys the dev server keeps orders in memory.
 */

// Each flow visits nine pages; the dev server compiles some on first visit.
test.describe.configure({ timeout: 120_000 });

type Flow = {
  currency: "USD" | "PHP" | "EUR" | "GBP";
  /** Studio ANC Headphones price, shown on the landing hero. */
  heroPrice: string;
  subtotal: string;
  discount: string;
  total: string;
  fillAddress: (page: Page) => Promise<void>;
  addressCheck: string;
};

const field = (page: Page, name: string | RegExp) => page.getByRole("textbox", { name });

// Studio ANC Headphones (White) + Mini Speaker (Black), with the 10% bundle and free shipping.
const FLOWS: Flow[] = [
  {
    currency: "USD",
    heroPrice: "$89",
    subtotal: "$107",
    discount: "−$11",
    total: "$96",
    addressCheck: "10118 United States",
    fillAddress: async (page) => {
      await field(page, "Full name").fill("Jordan Lee");
      await field(page, "Mobile number").fill("(212) 555-0123");
      await field(page, "Email").fill("jordan@example.com");
      await page.getByRole("combobox", { name: "Country" }).selectOption("US");
      await field(page, "Address line 1").fill("350 Fifth Avenue");
      await field(page, "City").fill("New York");
      await page.getByRole("combobox", { name: "State" }).selectOption("NY");
      await field(page, "ZIP code").fill("10118");
    },
  },
  {
    currency: "PHP",
    heroPrice: "₱4,999",
    subtotal: "₱5,998",
    discount: "−₱600",
    total: "₱5,398",
    addressCheck: "Barangay San Antonio",
    fillAddress: async (page) => {
      await field(page, "Full name").fill("Niña Dela Cruz-Santos");
      await field(page, "Mobile number").fill("0917 123 4567");
      await field(page, "Email").fill("nina@example.ph");
      await field(page, "Address line 1").fill("Unit 4B, 12 Mabini Street");
      await field(page, "Barangay").fill("San Antonio");
      await field(page, "City or municipality").fill("Pasig");
      await field(page, "Province").fill("Metro Manila");
      await field(page, "Postal code").fill("1605");
    },
  },
  {
    currency: "EUR",
    heroPrice: "€85",
    subtotal: "€102",
    discount: "−€10",
    total: "€92",
    addressCheck: "75001 France",
    fillAddress: async (page) => {
      await field(page, "Full name").fill("Amélie Lefèvre 🎧");
      await field(page, "Mobile number").fill("06 12 34 56 78");
      await field(page, "Email").fill("amelie@example.fr");
      await page.getByRole("combobox", { name: "Country" }).selectOption("FR");
      await field(page, "Address line 1").fill("8 Rue de Rivoli");
      await field(page, "City").fill("Paris");
      await field(page, "Postal code").fill("75001");
    },
  },
  {
    currency: "GBP",
    heroPrice: "£75",
    subtotal: "£90",
    discount: "−£9",
    total: "£81",
    addressCheck: "SW1A 2AA United Kingdom",
    fillAddress: async (page) => {
      await field(page, "Full name").fill("Sam Müller");
      await field(page, "Mobile number").fill("07911 123456");
      await field(page, "Email").fill("sam@example.co.uk");
      await page.getByRole("combobox", { name: "Country" }).selectOption("GB");
      await field(page, "Address line 1").fill("10 Downing Street");
      await field(page, "Town or city").fill("London");
      await field(page, "Postcode").fill("sw1a2aa");
    },
  },
];

async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, `page ${page.url()} scrolls sideways`).toBeLessThanOrEqual(0);
}

/** The visible amount inside a <Price>, which renders every currency and shows one. */
const visiblePrice = (page: Page, scope: string) =>
  page.locator(`${scope} [data-price-currency]:visible`).first();

const cartButton = (page: Page) => page.getByRole("button", { name: /^Cart, \d+ items?$/ });
const miniCart = (page: Page) => page.getByRole("dialog", { name: /Your cart/ });

async function openProductFromHeader(page: Page, category: string, product: string) {
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: category })
    .click();
  await expect(page.getByRole("heading", { level: 1, name: category })).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: product }).click();
  await expect(page.getByRole("heading", { level: 1, name: product })).toBeVisible({
    timeout: 20_000,
  });
}

for (const flow of FLOWS) {
  test(`full shopping flow in ${flow.currency}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    // 1. First visit shows USD everywhere.
    await page.goto("/");
    await expect(page.getByRole("combobox", { name: "Currency" })).toHaveValue("USD");
    await expect(visiblePrice(page, "figcaption")).toHaveText("$89");
    await expectNoSidewaysScroll(page);

    // 2. Switch currency: every price changes at once, and the choice survives a refresh.
    await page.getByRole("combobox", { name: "Currency" }).selectOption(flow.currency);
    await expect(visiblePrice(page, "figcaption")).toHaveText(flow.heroPrice);
    await page.reload();
    await expect(page.getByRole("combobox", { name: "Currency" })).toHaveValue(flow.currency);
    await expect(visiblePrice(page, "figcaption")).toHaveText(flow.heroPrice);

    // 3. Headphones: header link, shop, product page, pick a colour, add to cart.
    await openProductFromHeader(page, "Headphones", "Studio ANC Headphones");
    await expectNoSidewaysScroll(page);
    await page
      .locator("label")
      .filter({ has: page.getByRole("radio", { name: "White" }) })
      .click();
    await expect(page.getByRole("img", { name: /in White, front view/ })).toBeVisible();
    await expect(cartButton(page)).toHaveAccessibleName("Cart, 0 items");
    await page.getByRole("button", { name: "Add to cart" }).click();
    await expect(miniCart(page)).toBeVisible();
    await expect(miniCart(page)).toContainText("White");
    await page.keyboard.press("Escape");
    await expect(cartButton(page)).toHaveAccessibleName("Cart, 1 item");

    // 4. A speaker completes the bundle offer.
    await openProductFromHeader(page, "Speakers", "Mini Speaker");
    await page.getByRole("button", { name: "Add to cart" }).click();
    await expect(miniCart(page)).toContainText("Bundle discount (10%)");
    await miniCart(page).getByRole("link", { name: "View cart" }).click();

    // 5. Cart totals in the selected currency.
    await expect(page.getByRole("heading", { level: 1, name: "Your cart" })).toBeVisible();
    const summary = page.getByRole("region", { name: "Order summary" });
    await expect(
      summary.getByText("Subtotal", { exact: true }).locator("xpath=following-sibling::dd"),
    ).toHaveText(flow.subtotal);
    await expect(summary).toContainText(flow.discount);
    await expect(
      summary.getByText("Shipping", { exact: true }).locator("xpath=following-sibling::dd"),
    ).toHaveText("Free");
    await expect(
      summary.getByText("Total", { exact: true }).locator("xpath=following-sibling::dd"),
    ).toHaveText(flow.total);
    await expectNoSidewaysScroll(page);

    // 6. Checkout shows the same amount to pay on delivery.
    await summary.getByRole("link", { name: "Checkout" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Checkout" })).toBeVisible();
    await expect(
      page.getByText("Amount to pay on delivery").locator("xpath=following-sibling::dd"),
    ).toHaveText(flow.total);
    await flow.fillAddress(page);
    await field(page, /Landmark/).fill("<b>Ring twice</b>");
    await expectNoSidewaysScroll(page);
    await page.getByRole("button", { name: `Place order (${flow.total})` }).click();

    // 7. Confirmation in the order's currency; the cart is empty.
    await expect(page).toHaveURL(/\/order\/AMP-\d{4}-\d{6}\?token=[0-9a-f-]{36}$/, {
      timeout: 20_000,
    });
    const status = page.getByRole("region", { name: "Order status" });
    await expect(status).toContainText("Pending confirmation");
    await expect(status).toContainText(flow.total);
    const items = page.getByRole("region", { name: "Items" });
    await expect(items).toContainText("Studio ANC Headphones");
    await expect(items).toContainText("White × 1");
    await expect(items).toContainText("Mini Speaker");
    await expect(page.getByRole("region", { name: "Delivery address" })).toContainText(
      flow.addressCheck,
    );
    // Typed HTML is shown as text, never run or rendered.
    await expect(page.getByText("<b>Ring twice</b>")).toBeVisible();
    await expect(cartButton(page)).toHaveAccessibleName("Cart, 0 items");
    await expectNoSidewaysScroll(page);

    // A refresh still shows the order.
    await page.reload();
    await expect(status).toContainText(flow.total);

    expect(errors).toEqual([]);
  });
}
