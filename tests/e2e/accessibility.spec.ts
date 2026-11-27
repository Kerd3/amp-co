import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Build step 13: automated WCAG 2.1 A and AA checks (axe-core) on every page
 * and key state, in both Playwright projects (desktop and 360px). Automated
 * checks catch part of the problems; docs/ACCESSIBILITY.md records the
 * manual keyboard, contrast and zoom review.
 */

test.describe.configure({ timeout: 90_000 });

/** The dev server compiles a route on its first visit, which can take several seconds. */
const FIRST_VISIT = { timeout: 20_000 };

const CART = [
  { productId: "hp-studio", color: "Black", quantity: 1 },
  { productId: "sp-mini", color: "Blue", quantity: 2 },
  { productId: "wr-band", color: "Black", quantity: 1 },
];

async function seedCart(page: Page, items: unknown[] = CART) {
  await page.addInitScript((cart) => {
    localStorage.setItem("amp-co-cart", JSON.stringify({ state: { items: cart }, version: 1 }));
  }, items);
}

async function expectNoViolations(page: Page, label: string) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    // The Next.js dev tools badge is not part of the site.
    .exclude("nextjs-portal")
    .analyze();
  // Heading order is a best-practice rule, not WCAG, but Lighthouse scores it.
  const headings = await new AxeBuilder({ page })
    .withRules(["heading-order"])
    .exclude("nextjs-portal")
    .analyze();
  const summary = [...results.violations, ...headings.violations].map(
    (v) =>
      `${v.id} (${v.impact}): ${v.help}\n` +
      v.nodes
        .slice(0, 3)
        .map(
          (n) =>
            `    ${n.target.join(" ")}\n      ${n.failureSummary?.split("\n").join("\n      ")}`,
        )
        .join("\n"),
  );
  expect(summary, `axe violations on ${label}`).toEqual([]);
}

const PAGES: { label: string; path: string; ready: (page: Page) => Promise<void> }[] = [
  {
    label: "landing",
    path: "/",
    ready: (p) => expect(p.getByRole("heading", { level: 1 })).toBeVisible(FIRST_VISIT),
  },
  {
    label: "shop",
    path: "/shop?category=speakers&sort=price-asc",
    ready: (p) =>
      expect(p.getByRole("heading", { level: 1, name: "Speakers" })).toBeVisible(FIRST_VISIT),
  },
  {
    label: "product",
    path: "/product/studio-anc-headphones",
    ready: (p) => expect(p.getByRole("button", { name: "Add to cart" })).toBeVisible(FIRST_VISIT),
  },
  {
    label: "sold-out product",
    path: "/product/pulse-band",
    ready: (p) => expect(p.getByRole("button", { name: "Add to cart" })).toBeDisabled(FIRST_VISIT),
  },
  {
    label: "empty cart",
    path: "/cart",
    ready: (p) => expect(p.getByText("Your cart is empty")).toBeVisible(FIRST_VISIT),
  },
  {
    label: "unknown product (404)",
    path: "/product/nope",
    ready: (p) => expect(p.getByRole("heading", { level: 1 })).toBeVisible(FIRST_VISIT),
  },
  {
    label: "unknown page (404)",
    path: "/nope",
    ready: (p) => expect(p.getByRole("heading", { level: 1 })).toBeVisible(FIRST_VISIT),
  },
];

for (const { label, path, ready } of PAGES) {
  test(`axe: ${label}`, async ({ page }) => {
    await page.goto(path);
    await ready(page);
    await expectNoViolations(page, label);
  });
}

test("axe: cart with items, a sold-out line and the bundle", async ({ page }) => {
  await seedCart(page);
  await page.goto("/cart");
  await expect(page.getByText("No longer available", { exact: true })).toBeVisible();
  await expectNoViolations(page, "cart with items");
});

test("axe: open mini cart", async ({ page }) => {
  await seedCart(page);
  await page.goto("/shop");
  await page.getByRole("button", { name: /^Cart, \d+ items?$/ }).click();
  await expect(page.getByRole("dialog", { name: /Your cart/ })).toBeVisible();
  await expectNoViolations(page, "mini cart");
});

test("axe: checkout, before and after a failed submit", async ({ page }) => {
  await seedCart(page, [{ productId: "hp-studio", color: "Black", quantity: 1 }]);
  await page.goto("/checkout");
  await expect(page.getByRole("button", { name: /Place order/ })).toBeVisible();
  await expectNoViolations(page, "checkout");
  await page.getByRole("button", { name: /Place order/ }).click();
  await expect(page.getByRole("alert").filter({ hasText: "problems" })).toBeFocused();
  await expectNoViolations(page, "checkout with errors");
});

test("axe: order confirmation", async ({ page }) => {
  await seedCart(page, [{ productId: "ac-charger", color: "White", quantity: 1 }]);
  await page.goto("/checkout");
  const field = (name: string) => page.getByRole("textbox", { name });
  await field("Full name").fill("Niña Santos");
  await field("Mobile number").fill("0917 123 4567");
  await field("Email").fill("nina@example.ph");
  await field("Address line 1").fill("12 Mabini Street");
  await field("Barangay").fill("San Antonio");
  await field("City or municipality").fill("Pasig");
  await field("Province").fill("Metro Manila");
  await field("Postal code").fill("1605");
  await page.getByRole("button", { name: /Place order/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /Thank you/ })).toBeVisible({
    timeout: 20_000,
  });
  await expectNoViolations(page, "order confirmation");
});

test.describe("reflow at 320px (WCAG 1.4.10: same as 1280px zoomed to 400%)", () => {
  test.use({ viewport: { width: 320, height: 640 } });
  for (const path of ["/", "/shop", "/product/studio-anc-headphones", "/cart", "/nope"]) {
    test(`no sideways scroll on ${path}`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
