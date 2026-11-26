# Amp & Co. Test Plan

How the acceptance criteria and edge cases in [SPEC.md](SPEC.md) are tested. The project is done when every row below has a test or a manual check.

## Strategy

| Layer | Tool | What it covers | Where |
| --- | --- | --- | --- |
| Unit | Vitest | Business rules as pure functions: money, catalog sorting, cart pricing, checkout schema, order creation and recalculation | `src/lib/*.test.ts`, `src/data/*.test.ts` |
| Component | Vitest + Testing Library (jsdom) | Components and their accessibility: names, roles, focus, error messages, states | `src/components/**/*.test.tsx` |
| End to end | Playwright (Chromium) | Real browser flows, run twice: desktop and a 360px phone width | `tests/e2e/*.spec.ts` |

Most checks sit in the fast unit and component layers. Playwright covers what only a real browser can prove: navigation without reloads, the Back button, focus traps, storage across reloads, CSS-driven currency switching, layout width, and the full flow from landing page to order confirmation.

**Security boundaries get extra tests:** prices from the browser are ignored, the form is validated again on the server, stock is checked on the server, duplicate submits create one order, order pages need their private token, and tampered browser storage is reset.

## Running the tests

```
npm test            # unit and component tests
npm run test:e2e    # Playwright, desktop and 360px
```

Playwright starts `npm run dev` if it is not already running. Without Supabase keys the dev server keeps orders in memory, so the checkout tests work on any machine. A production build refuses to place orders without Supabase, so end-to-end tests run against the dev server.

## Acceptance criteria

| # | Criterion | Unit / component | End to end |
| --- | --- | --- | --- |
| **Browsing** | | | |
| B1 | Landing page shows all sections and links to shop, categories and products | `landing.test.tsx` (each section) | `edge-cases.spec.ts`: landing page shows every section and links |
| B2 | Category filters update the grid without a reload; empty result shows a message | `landing.test.tsx`, `shop.test.tsx` | `shop.spec.ts`: filter pills, header link without a full reload |
| B3 | Shop sorts by newest, price both ways, name A to Z and in stock first | `catalog.test.ts`, `shop.test.tsx` | `shop.spec.ts`: sorting, in stock first, currency-aware price sort |
| B4 | Product page shows gallery, price, colours, quantity, stock and specs; a colour swaps the images | `product-view.test.tsx` | `product.spec.ts`; `full-flow.spec.ts` (picks White) |
| B5 | A sold-out colour shows Sold out and Add to cart is disabled | `product-view.test.tsx` | `product.spec.ts`: sold-out product |
| **Currency** | | | |
| C1 | First visit shows USD on every page | `currency-store.test.ts` | `full-flow.spec.ts` step 1 |
| C2 | Switching updates every price, the cart and checkout totals at once | `cart-ui.test.tsx`, `checkout-ui.test.tsx` | `full-flow.spec.ts` in USD, PHP, EUR and GBP |
| C3 | The chosen currency survives a refresh | `currency-store.test.ts`, `CurrencySelector.test.tsx` | `full-flow.spec.ts` step 2 (reload) |
| **Cart** | | | |
| K1 | Add to cart opens the mini cart and updates the header count | `product-view.test.tsx`, `layout.test.tsx` | `cart.spec.ts`; `full-flow.spec.ts` |
| K2 | Same product and colour again raises the quantity, not the line count | `cart.test.ts` | `cart.spec.ts` |
| K3 | Quantity changes between 1 and stock; lines can be removed | `cart.test.ts`, `cart-ui.test.tsx` | `cart.spec.ts` |
| K4 | Free shipping and the bundle discount apply at the thresholds | `cart.test.ts` (exact thresholds in every currency) | `cart.spec.ts`; `full-flow.spec.ts` (bundle in all four currencies) |
| K5 | The cart survives a refresh; an empty cart shows a message and a Shop link | `cart-ui.test.tsx` | `cart.spec.ts` |
| **Checkout** | | | |
| H1 | Checkout redirects to the cart when the cart is empty | `checkout-ui.test.tsx` | `checkout.spec.ts` |
| H2 | Required fields show errors; Barangay only for the Philippines | `checkout-schema.test.ts`, `checkout-ui.test.tsx` | `checkout.spec.ts` |
| H3 | Invalid phone, email or postal code rejected in the browser and on the server | `checkout-schema.test.ts`, `orders.test.ts` (server) | `checkout.spec.ts` (browser) |
| H4 | Placing an order saves it as Pending confirmation, empties the cart, opens the confirmation | `orders.test.ts`, `checkout-submit.test.tsx` | `checkout.spec.ts`, `order.spec.ts`, `full-flow.spec.ts` |
| H5 | Double-clicking Place order creates one order | `checkout-ui.test.tsx` (button), `orders.test.ts` (idempotency) | `edge-cases.spec.ts`: lost reply, same order on retry |
| H6 | The saved total matches a server recalculation even if the browser sends altered prices | `orders.test.ts`: ignores prices and totals sent by the browser | Unit only (see Gaps) |

## Edge cases

| Situation | Tests |
| --- | --- |
| Item sells out while in the cart | `cart.test.ts`, `cart-ui.test.tsx`, `cart.spec.ts`, `orders.test.ts` (server refuses) |
| Quantity in cart exceeds new stock | `cart.test.ts`, `edge-cases.spec.ts` |
| Product removed from the catalog | `cart.test.ts`, `edge-cases.spec.ts` |
| Corrupted or tampered cart storage | `cart-ui.test.tsx`, `cart.spec.ts` |
| Currency switched during checkout | `checkout-ui.test.tsx`, `edge-cases.spec.ts` (order saved in the currency shown) |
| Network fails on Place order | `checkout-submit.test.tsx`, `edge-cases.spec.ts` (reply lost after saving; retry returns the same order) |
| Refresh on the confirmation page | `order.spec.ts`, `full-flow.spec.ts` |
| Unknown order ID or product slug | `order.spec.ts`, `product.spec.ts` |
| Long names, emoji, accented letters | `checkout-schema.test.ts`, `full-flow.spec.ts` (Niña, Amélie 🎧, Müller) |
| Script or HTML typed into a field | `checkout-schema.test.ts`, `orders.test.ts`, `order-confirmation.test.tsx`, `full-flow.spec.ts` |
| Image fails to load | `landing.test.tsx` (placeholder on error) |
| Order page without its private token | `orders.test.ts`, `order.spec.ts` |

## Accessibility and layout

| Requirement | Tests |
| --- | --- |
| Keyboard use and visible focus | Component tests use roles and focus; `product.spec.ts` (arrow keys on colours), `cart.spec.ts` (mini cart focus trap, Escape, focus return), `checkout.spec.ts` (error summary focus) |
| Form errors announced | `shared.test.tsx`, `checkout-ui.test.tsx` (role alert, aria-describedby) |
| 360px to 1440px, no sideways scroll | Every Playwright test also runs at 360px; `full-flow.spec.ts` checks width on every page; `accessibility.spec.ts` checks reflow at 320px |
| WCAG 2.1 A and AA (automated) | `accessibility.spec.ts`: axe-core on every page and key state (mini cart open, checkout with errors, confirmation), desktop and 360px. Full audit: [ACCESSIBILITY.md](ACCESSIBILITY.md) |

## Gaps and follow-ups

1. **Screen reader testing.** Automated axe checks and roles in tests cover names and states, but a manual pass with NVDA or VoiceOver has not been done.
2. **Lighthouse Performance below 90 locally.** Accessibility, Best practices and SEO meet 90+; Performance scored 80 to 88 on this machine. Re-measure on the Vercel preview (see [ACCESSIBILITY.md](ACCESSIBILITY.md)).
3. **Supabase integration.** Orders are tested through the store interface with an in-memory store, and the Supabase row mapping is unit-tested. A test against a real Supabase project (RLS, unique key, view token) needs a project and keys.
4. **Tampered prices at the HTTP level.** Covered at the function level (`createOrder` ignores any price field). The browser never sends prices, so an HTTP-level test would only repeat this.
5. **Browsers.** Playwright runs Chromium only. Adding Firefox and WebKit means downloading more browsers.
