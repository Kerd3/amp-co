import { expect, test as setup } from "@playwright/test";

/**
 * Visits each route once, one at a time, before the parallel tests start.
 * The Next.js dev server compiles a route on its first visit, and many
 * simultaneous first visits to the same route occasionally make it fail
 * ("Unexpected end of JSON input" inside Next.js). A production build served
 * 60 concurrent product requests without errors, so this only affects
 * development; warming the routes keeps the test run reliable.
 */
const ROUTES = [
  "/",
  "/shop",
  "/product/studio-anc-headphones",
  "/product/pulse-band",
  "/product/does-not-exist",
  "/cart",
  "/checkout",
  "/order/AMP-2026-000000?token=warmup",
  "/no-such-page",
];

setup("warm up dev server routes", async ({ request }) => {
  setup.setTimeout(180_000);
  for (const route of ROUTES) {
    const response = await request.get(route);
    expect(response.status(), route).toBeLessThan(500);
  }
});
