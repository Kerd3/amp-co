# Case study: Amp & Co. Tech Store

**Live site:** [amp-co.vercel.app](https://amp-co.vercel.app) · **Code:** this repository · **Role:** design, build, test and launch (solo)

Amp & Co. is a small online store for an own-brand range of headphones, earbuds, wearables, speakers and accessories. Shoppers browse, filter and sort, pick a colour, fill a cart and check out with cash on delivery, in US dollars, Philippine pesos, euros or pounds. The products are sample data; everything else behaves like a real shop, including orders saved in a database with stock that runs out.

![Landing page](images/home.png)

## The goal

Build a store that is small in scope but production-grade where it matters: money handled correctly, a checkout that cannot be tricked or double-submitted, stock that stays true under concurrent orders, and pages that are fast and accessible on a phone. The whole project followed a written spec ([SPEC.md](SPEC.md)) with acceptance criteria, built in 13 steps, each reviewed and tested before the next.

## Results

| | |
| --- | --- |
| PageSpeed Insights (production, mobile) | Performance 97 to 99, Accessibility 100, Best practices 100, SEO 100 |
| PageSpeed Insights (production, desktop) | 100 in every category on home, shop and product |
| Layout shift (CLS) | 0 on every measured page |
| Automated tests | 305 unit and component tests (Vitest), 123 end-to-end tests (Playwright, desktop and 360px) |
| Accessibility | WCAG 2.1 AA checked with axe-core on every page and key state, plus manual keyboard, contrast and zoom review |
| Page weight | 73 product, hero and category photos in WebP, about 3 MB in total |

Full numbers: [ACCESSIBILITY.md](ACCESSIBILITY.md).

| Shop | Product |
| --- | --- |
| ![Shop with filters](images/shop.png) | ![Product page with colours](images/product.png) |

| Checkout at 360px | Order confirmation |
| --- | --- |
| ![Checkout on a phone](images/checkout-mobile.png) | ![Order confirmation](images/order.png) |

## Key decisions

### 1. Never trust a price from the browser

The cart in the browser holds only product, colour and quantity. At checkout the server action re-validates the form with the same Zod schema the browser used, looks every item up in the catalog, and recalculates prices, the bundle discount and shipping in the order's currency. Money is stored as integers in the smallest unit (cents, centavos, pence) and formatted in one place, so there is no floating-point drift and no way to post a cheaper price.

### 2. Let the database own stock

Checking stock in application code and then saving the order leaves a gap where two shoppers can both buy the last unit. A single Postgres function, `place_order`, locks the stock rows in a fixed order (so concurrent orders cannot deadlock), reduces each line only if enough is left, and inserts the order, all in one transaction. If any line is short, nothing is saved and the shopper sees which item sold out.

### 3. Make double submits harmless

Every checkout attempt carries an idempotency key. A double click or a retry after a dropped connection returns the order that was already saved, not a second one. The key is tied to a fingerprint of the cart, currency and form, so changing anything gets a fresh key: a real change is never mistaken for a retry.

### 4. Private order links without accounts

Order numbers are sequential (`AMP-2026-000123`), which would let anyone guess other orders. The confirmation link also carries a random token, compared in constant time on the server. A wrong token returns exactly the same page as a missing order, so the link cannot be used to probe which orders exist.

### 5. Four currencies with no flash

A shopper's currency choice lives in the browser, but pages are rendered on the server. Rendering one currency and correcting it after load would flash the wrong price. Instead every price renders in all four currencies and CSS shows only the one matching an attribute on `<html>`, which a tiny inline script sets before the first paint. Switching currency changes one attribute, with no network request and no layout shift.

### 6. Defence in depth at checkout

Security headers on every route, a honeypot field, a per-instance rate limit in the app and a Vercel Firewall rule (10 order attempts per 10 minutes per IP). The database is closed to the public: Row Level Security with no policies, and the server's key is the only one allowed to run `place_order`.

## Things that went wrong, and what I changed

- **Permission denied in production.** Orders worked locally but failed on the preview. Supabase's request logs showed two separate causes: the deployment had the publishable key instead of the secret one, and newer Supabase projects no longer give the server role access to new tables automatically. The fix was the right key plus an explicit, minimal grant migration ([0004](../supabase/migrations/0004_service_role_grants.sql)); the README now says which key to use.
- **Images that might never appear on Vercel.** Pages decided whether a photo existed by checking the disk while rendering. A serverless function on Vercel may not include the `public` folder, so production could have shown placeholders forever. An import script now writes a list of available images at build time, and a test fails if that list and the folder disagree.
- **A test suite that blocked itself.** The new production rate limit blocked the end-to-end suite, which places dozens of orders from one address, and the in-memory store sold products out across runs. The limit now runs in production only, and the development store checks stock without reducing it; stock reduction is covered by its own unit tests.
- **Heading order.** PageSpeed scored the shop 98 for accessibility because the page jumped from the page title to product names. A hidden "Products" heading fixed it, and the axe tests now check heading order on every page so it cannot regress.

## Product photography

All 73 images were generated with Google Flow from one set of prompts ([IMAGE-PROMPTS.md](IMAGE-PROMPTS.md)) that fix the background colour, lighting and framing, so the catalog reads as one brand. The angle and close-up views were made by editing each product's front photo rather than generating from scratch, which keeps the same product design across all three views. An import script crops, resizes and converts each download to WebP and files it under the right name.

## Stack

Next.js 16 (App Router, Cache Components, server actions), React 19, TypeScript in strict mode, Tailwind CSS 4 with design tokens, Zustand for the cart and currency, React Hook Form with Zod and libphonenumber-js for per-country address and phone rules, Supabase Postgres, Vitest with Testing Library, Playwright with axe-core, Vercel hosting and firewall.

## What I would do next

- Show live stock from the database on product pages (today the storefront shows catalog stock and the database has the final say at checkout).
- Accounts and order history, online payments and confirmation emails, which were out of scope for version 1.
- A full script Content Security Policy with nonces.
- Trim the shared JavaScript further; PageSpeed still reports about 60 KiB of unused framework code on first load.
