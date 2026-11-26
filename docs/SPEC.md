# Amp & Co. Tech Store: Project Spec

Nov 26, 2026 · @Ezekeil

## Overview

Amp & Co. is a portfolio e-commerce site for an own-brand tech and gadgets store. It covers the full shopping flow: landing page, product page, cart and cash-on-delivery checkout. It will be built with Claude Code and installed skills.

| Decision | Choice |
| --- | --- |
| Project type | Portfolio project (sample data, no real sales) |
| Brand | Own brand "Amp & Co."; product images generated with Google Flow |
| Scope | Full flow: landing, product page, cart, checkout, order confirmation |
| Currencies | USD (default), PHP, EUR, GBP |
| Payment | Cash on delivery only |
| Delivery | Customer enters a full delivery address at checkout |
| Design | Clean and minimal (see the existing landing page design, to be renamed Amp & Co.) |

## Product catalog

The store launches with 11 products in 5 categories. Each product has a fixed price per currency, so every price looks clean (no $88.73). These are suggested portfolio prices, not market research; adjust them freely.

| ID | Product | Category | USD | PHP | EUR | GBP | Badge |
| --- | --- | --- | --- | --- | --- | --- | --- |
| hp-studio | Studio ANC Headphones | Headphones | $89 | ₱4,999 | €85 | £75 | Featured |
| hp-lite | Lite On-Ear Headphones | Headphones | $45 | ₱2,499 | €42 | £37 |  |
| eb-pro | Air Buds Pro (ANC) | Earbuds | $55 | ₱2,999 | €52 | £45 | Bestseller |
| eb-basic | Air Buds Basic | Earbuds | $26 | ₱1,499 | €25 | £22 |  |
| wr-watch | Pulse Smartwatch | Wearables | $69 | ₱3,999 | €65 | £57 | New |
| wr-band | Pulse Band | Wearables | $26 | ₱1,499 | €25 | £22 |  |
| sp-tower | Tower Speaker (waterproof) | Speakers | $62 | ₱3,499 | €59 | £52 |  |
| sp-mini | Mini Speaker | Speakers | $18 | ₱999 | €17 | £15 | New |
| ac-charger | 65W GaN Charger | Accessories | $21 | ₱1,199 | €20 | £18 |  |
| ac-powerbank | 20,000mAh Power Bank | Accessories | $26 | ₱1,499 | €25 | £22 |  |
| ac-cable | USB-C Braided Cable (1 m) | Accessories | $6 | ₱349 | €6 | £5 |  |

**Variants:** each product has 1 to 3 colours (for example Black, White, Blue). Colour does not change the price.

**Stock:** each product and colour has a stock count. One product is set to sold out in the sample data, so that state gets tested.

**Shipping and fees**

| Rule | USD | PHP | EUR | GBP |
| --- | --- | --- | --- | --- |
| Free shipping at or above | $50 | ₱2,500 | €45 | £40 |
| Shipping fee below that | $5 | ₱150 | €5 | £4 |
| COD fee | none | none | none | none |

Other store rules: 1-year warranty, 30-day returns, 10% off when the cart holds headphones or earbuds plus a speaker (the "bundle" offer).

## Pages and user flow

The site has six pages. A shopper can reach the cart from any page, and checkout only opens when the cart has items.

| Page | Route | What it does |
| --- | --- | --- |
| Landing | `/` | Hero, store promises, categories, featured products with filters, bundle offer, newsletter, footer |
| Shop (all products) | `/shop` | Full product grid, filter by category, sort by newest (default), price, name A to Z or in stock first |
| Product page | `/product/[slug]` | Image gallery, name, price, colour picker, quantity, stock status, Add to cart, description, specs, related products |
| Cart | `/cart` | Line items, change quantity, remove, subtotal, shipping, bundle discount, total, Checkout button |
| Checkout | `/checkout` | Contact and delivery address form, order summary, cash-on-delivery notice, Place order |
| Order confirmation | `/order/[id]` | Order number, items, total to pay on delivery, delivery address, what happens next |

Main flow:

1. Shopper lands on the home page or a product page.
2. Picks a colour and quantity, then adds to cart (a slide-out mini cart confirms it).
3. Opens the cart and reviews items and totals.
4. Goes to checkout and fills in the delivery details.
5. Places the order and sees the confirmation page.

## Currency rules

USD is the default. A shopper switches currency from a selector in the header, and every price on every page changes at once.

- **Supported:** USD ($), PHP (₱), EUR (€), GBP (£).
- **Fixed prices, no live exchange rates:** each product stores its own price in all four currencies (see the catalog). This keeps prices clean and needs no external API.
- **Formatting:** use the browser's `Intl.NumberFormat` with the currency code. PHP shows a thousands separator (₱4,999). Whole numbers only, no decimals.
- **Remembered choice:** the selected currency is saved in the browser and restored on the next visit.
- **Locked at checkout:** the order stores the currency and the prices it was placed in. Switching currency later does not change a placed order.
- **Money in code:** prices are stored as whole numbers in the smallest unit (cents, centavos), never as decimals, to avoid rounding errors.

## Checkout: cash on delivery

Cash on delivery is the only payment method. The shopper pays the courier when the order arrives, so checkout collects contact details and a precise delivery address, and no card data.

| Field | Required | Validation and notes |
| --- | --- | --- |
| Full name | Yes | 2 to 80 characters |
| Mobile number | Yes | Valid for the selected country, stored in international format (+63 9XX XXX XXXX for the Philippines). The courier calls this number |
| Email | Yes | Valid email format; used for the order confirmation |
| Country | Yes | Dropdown: Philippines, United States, United Kingdom, plus EU countries. Changes the fields below |
| Address line 1 | Yes | House or unit number, building, street |
| Address line 2 | No | Subdivision, village, apartment details |
| Barangay | Yes, Philippines only | Shown only when the country is the Philippines |
| City or municipality | Yes |  |
| Province, state or county | Yes for the Philippines and US | Dropdown of US states; text for the others |
| Postal or ZIP code | Yes | Format checked per country (PH 4 digits, US 5 digits, UK postcode pattern) |
| Landmark or delivery notes | No | Up to 200 characters, e.g. "blue gate beside the sari-sari store" |
| Save address for next time | No | Checkbox; stores the address in the browser only |

Checkout rules:

- Errors show next to each field on submit and when a field loses focus, with a summary at the top.
- The order summary shows items, subtotal, shipping, discount and the **amount to pay on delivery**.
- A clear notice says "Pay with cash when your order arrives. Please prepare the exact amount."
- The Place order button is disabled while submitting, so one click places one order.
- After placing, the cart empties and the shopper lands on the confirmation page with an order number like `AMP-2026-000123`. The confirmation link also carries a private token, because order numbers are easy to guess.
- Order status starts as **Pending confirmation**. Later statuses: Confirmed, Shipped, Delivered, Cancelled.

## Data model and components

Four core types cover the store. Prices are kept per currency in the smallest unit.

```ts
type Currency = 'USD' | 'PHP' | 'EUR' | 'GBP';
type Money = Record<Currency, number>; // e.g. { USD: 8900, PHP: 499900, EUR: 8500, GBP: 7500 }

type Product = {
  id: string; slug: string; name: string;
  category: 'headphones' | 'earbuds' | 'wearables' | 'speakers' | 'accessories';
  description: string; specs: { label: string; value: string }[];
  price: Money; salePrice?: Money;
  colors: { name: string; hex: string; stock: number; images: string[] }[];
  badge?: 'new' | 'bestseller' | 'featured';
  addedAt: string; // ISO date, used for "newest" sorting
};

type CartItem = { productId: string; color: string; quantity: number };

type Order = {
  id: string; // AMP-2026-000123
  createdAt: string; currency: Currency;
  items: { productId: string; name: string; color: string; quantity: number; unitPrice: number }[];
  subtotal: number; shipping: number; discount: number; total: number;
  customer: { fullName: string; phone: string; email: string };
  address: { country: string; line1: string; line2?: string; barangay?: string; city: string;
             region?: string; postalCode: string; notes?: string };
  paymentMethod: 'COD';
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
};
```

| Area | Components |
| --- | --- |
| Layout | `Header`, `CurrencySelector`, `CartButton`, `MiniCart`, `Footer` |
| Landing | `Hero`, `TrustBar`, `CategoryGrid`, `FeaturedProducts`, `FilterPills`, `PromoBanner`, `Newsletter` |
| Products | `ProductCard`, `ProductGrid`, `Price`, `Badge`, `ProductGallery`, `ColorPicker`, `QuantityStepper`, `StockStatus`, `SpecsTable` |
| Cart | `CartLine`, `CartSummary`, `EmptyCart` |
| Checkout | `CheckoutForm`, `AddressFields`, `OrderSummary`, `CodNotice` |
| Shared | `Button`, `Input`, `Select`, `FieldError`, `Toast` |

## Tech stack

The recommended stack is Next.js with a small database for orders. That shows full-stack skills while staying free to host.

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js (App Router) + TypeScript | Pages, server actions and API in one project |
| Styling | Tailwind CSS | Fast to match the minimal design; easy for Claude Code to edit |
| Product data | Typed file `src/data/products.ts` | 11 products need no admin panel |
| Cart and currency state | Zustand, saved to localStorage | Cart survives a refresh; no login needed |
| Forms | React Hook Form + Zod | One Zod schema validates in the browser and again on the server |
| Phone numbers | libphonenumber-js | Checks numbers per country |
| Orders | Supabase (Postgres) via a Next.js server action | Real saved orders; free tier |
| Images | Google Flow exports, optimised with `next/image` (WebP) | Fast loading, consistent look |
| Tests | Vitest + Testing Library (unit), Playwright (end to end) | Covers the acceptance criteria |
| Hosting | Vercel (preview per branch, production on `main`) | Free, simple CI/CD |

Architecture rules:

- **The server recalculates every order.** It looks up prices from the product data and ignores any price sent by the browser.
- The server checks stock before saving an order and rejects quantities above stock. The database owns stock: checking it, reducing it and saving the order happen in one transaction (`place_order`), so two shoppers cannot buy the same last unit.
- Supabase keys live in `.env.local` and Vercel environment settings, never in code or in AI prompts.
- Orders can only be inserted from the server; the public cannot read the orders table.

## Acceptance criteria

The project is done when every box below is ticked and each one has a test or a manual check.

**Browsing**

- [ ] Landing page shows all sections from the design and links to the shop, categories and product pages.
- [ ] Category filters update the product grid without a page reload; an empty result shows a message.
- [ ] Shop page sorts by newest, price (low to high, high to low), name (A to Z) and in stock first (sold-out products last).
- [ ] Product page shows gallery, price, colour picker, quantity, stock status and specs; picking a colour swaps the images.
- [ ] A sold-out colour shows "Sold out" and its Add to cart button is disabled.

**Currency**

- [ ] First visit shows USD on every page.
- [ ] Switching to PHP, EUR or GBP updates every price, the cart and the checkout totals at once.
- [ ] The chosen currency is still selected after a page refresh.

**Cart**

- [ ] Add to cart opens the mini cart and updates the header count.
- [ ] Adding the same product and colour again increases the quantity instead of adding a new line.
- [ ] Quantity can be changed (1 to stock limit) and lines can be removed.
- [ ] Free shipping and the bundle discount apply at the thresholds in the catalog section.
- [ ] The cart survives a page refresh; an empty cart shows a message and a Shop link.

**Checkout**

- [ ] Checkout redirects to the cart when the cart is empty.
- [ ] Required fields show errors; the Barangay field appears only for the Philippines.
- [ ] Invalid phone, email or postal code is rejected in the browser and again on the server.
- [ ] Placing an order saves it with status Pending confirmation, empties the cart and opens the confirmation page.
- [ ] Double-clicking Place order creates only one order.
- [ ] The saved order total matches a server-side recalculation, even if the browser sends altered prices.

## Edge cases

| Situation | Expected behaviour |
| --- | --- |
| Item sells out while it sits in the cart | Cart marks the line "No longer available" and checkout is blocked until it is removed |
| Quantity in cart exceeds new stock | Quantity drops to the stock limit with a notice |
| Product removed from the catalog but saved in an old cart | Line is dropped on load with a notice |
| Corrupted or tampered localStorage cart | Cart resets to empty instead of crashing |
| Currency switched during checkout | Totals update; the order saves in the currency shown at the moment of placing |
| Network fails on Place order | Error toast, form keeps its values, shopper can retry; no duplicate order |
| Page refreshed on the confirmation page | Order still loads from its ID |
| Unknown order ID or product slug | Friendly 404 page with a Shop link |
| Very long names or notes, emoji, accented letters (e.g. Niña, Müller) | Accepted and displayed correctly; layout does not break |
| Script or HTML typed into a form field | Stored as plain text and shown escaped, never run |
| Image fails to load | Neutral placeholder with the product name |

## Accessibility and performance

Targets: WCAG 2.1 AA and a Lighthouse score of 90+ in every category on mobile.

- All controls work with the keyboard, with a visible focus ring; the mini cart traps focus and closes with Escape.
- Text contrast at least 4.5:1; icon-only buttons have labels; form errors are announced to screen readers.
- Every product image has alt text naming the product and colour.
- Layout works from 360 px phone width to 1440 px desktop.
- Images served as WebP with set sizes and lazy loading below the fold; the hero image loads first.
- Largest Contentful Paint under 2.5 s on a mid-range phone; no layout shift when images load.

## Out of scope (version 1)

- Online payments (cards, GCash, Maya, PayPal); COD only.
- User accounts, login, order history and wishlists.
- Admin dashboard; order status is changed directly in Supabase.
- Live exchange rates and tax or VAT calculation.
- Real courier integration, shipping-rate APIs and tracking.
- Product reviews and ratings.
- Sending real emails (the confirmation page replaces the email in v1).
- Translations; the site is English only.

## Product images with Google Flow

Every image uses one shared prompt template, so the catalog looks like one brand. Plan on 3 images per product colour: front, angle and detail.

```markdown
Studio product photo of [PRODUCT, e.g. over-ear wireless noise-cancelling headphones] in [COLOR] finish,
minimal modern design, no logos or text, [VIEW: front / three-quarter angle / close-up detail],
centered on a seamless light grey (#F1F5F9) background, soft diffused studio lighting, subtle shadow,
high detail, photorealistic, square 1:1 framing
```

| Image set | Size | Notes |
| --- | --- | --- |
| Product images | 1200 × 1200 | Same background and lighting on every product |
| Hero image | 1600 × 1200 | Studio ANC Headphones, more dramatic angle |
| Category tiles | 800 × 800 | One per category |
| Lifestyle (optional) | 1600 × 900 | Person using the product, for the promo banner |

File naming: `/public/images/products/[product-id]-[color]-[view].webp`, for example `hp-studio-black-front.webp`. Check each image for invented logos or text before using it.

## Claude Code setup

Start each session from this spec: paste it, or save it as `docs/SPEC.md` in the repo and point `CLAUDE.md` at it.

**Starter `CLAUDE.md`**

```markdown
# Amp & Co. Tech Store
Portfolio e-commerce site. Full spec: docs/SPEC.md (read it before any feature work).

## Stack
Next.js App Router, TypeScript (strict), Tailwind, Zustand, React Hook Form + Zod, Supabase, Vitest, Playwright.

## Structure
src/app (routes) · src/components (one folder per area) · src/data/products.ts · src/lib (money, cart, validation) · tests/e2e

## Rules
- Money is integers in the smallest unit; format only with src/lib/money.ts.
- The server recalculates order totals; never trust prices from the client.
- Every new component is keyboard accessible and works at 360 px width.
- No new dependency without asking first.
- Never write secrets in code; use .env.local.
- Never use the em dash character anywhere: UI copy, code comments, docs, commit messages. Use a comma, colon, period or parentheses instead.
- For all UI and UX work (layout, components, styling, interactions), use the ui-ux-pro-max skill.

## Commands
npm run dev · npm run lint · npm run typecheck · npm test · npm run test:e2e
```

**Skills to use at each step**

| Step | Skill |
| --- | --- |
| Architecture check before coding | `engineering:system-design`, `engineering:architecture` |
| Building UI that matches the design | `ui-ux-pro-max`, `frontend-design` |
| Button labels, errors, empty states | `design:ux-copy` |
| Test plan from the acceptance criteria | `engineering:testing-strategy` |
| Fixing bugs | `engineering:debug` |
| Review before each merge | `engineering:code-review` |
| Accessibility audit | `design:accessibility-review` |
| README and portfolio write-up | `engineering:documentation` |
| Before going live on Vercel | `engineering:deploy-checklist` |

**Build order (one branch and commit set per step)**

1. Scaffold Next.js, Tailwind, ESLint, Prettier, Vitest; add `CLAUDE.md` and `docs/SPEC.md`.
2. Product data, `Money` type and `money.ts` formatting, with unit tests.
3. Currency store and `CurrencySelector`.
4. Layout: header, footer, shared UI components.
5. Landing page, matching the existing design.
6. Shop page with filters and sorting.
7. Product page with gallery, colour picker and stock states.
8. Cart store, mini cart and cart page, with shipping and discount rules tested.
9. Checkout form and Zod schema with per-country address fields.
10. Supabase table and the place-order server action, with server-side recalculation.
11. Confirmation page and 404 pages.
12. Playwright end-to-end test of the full flow in all four currencies.
13. Accessibility and Lighthouse pass, then Vercel preview, then production.

## Open questions

- [ ] "European pound": this spec includes both the euro (€) and the British pound (£). Keep both, or only one?
- [ ] Which countries can order? COD across continents is unusual; for a portfolio, keep PH, US, UK and EU, or limit delivery to the Philippines and show prices only for the others?
- [ ] Are the suggested prices, the free-shipping thresholds and the 10% bundle discount right?
- [ ] Supabase for saved orders, or a simpler version that keeps orders only in the browser?
- [ ] Brand name: decided, Amp & Co.
