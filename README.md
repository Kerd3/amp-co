# Amp & Co. Tech Store

**Live: [amp-co.vercel.app](https://amp-co.vercel.app)** · **Case study: [docs/CASE-STUDY.md](docs/CASE-STUDY.md)**

A portfolio e-commerce store for an own-brand range of headphones, earbuds, wearables, speakers and accessories. It covers the whole shopping flow: browse, filter and sort, pick a colour, cart, cash-on-delivery checkout and an order confirmation, in four currencies (USD, PHP, EUR, GBP).

It is a portfolio project: the products are sample data and nothing is really sold or shipped.

![Amp & Co. landing page](docs/images/home.png)

PageSpeed Insights on production: Performance 97 to 100, and 100 for Accessibility, Best practices and SEO. 305 unit and component tests and 123 end-to-end tests.

## Highlights

- **Server-side order recalculation.** The browser sends only what the shopper chose (product, colour, quantity, currency) and the form. The server validates the form again with the same Zod schema, checks stock and recalculates every price, discount and shipping amount from the catalog.
- **Stock owned by the database.** One Postgres function checks stock, reduces it and saves the order in a single transaction, so two shoppers cannot buy the same last unit.
- **No duplicate orders.** Each checkout attempt carries an idempotency key, so a double click or a retry after a network error returns the same order. A changed cart gets a new key, so changes are never silently dropped.
- **Private order links.** Order numbers count up, so the confirmation page also needs a random token from the checkout link; a wrong token looks exactly like a missing order.
- **Prices with no flash.** Every price renders in all four currencies and CSS shows the selected one, set by a tiny script before the first paint.
- **Accessible.** WCAG 2.1 AA checked with axe-core on every page at desktop and 360px, keyboard-tested mini cart and colour picker, focused error summary at checkout.

## Stack

Next.js 16 (App Router, Cache Components), React 19, TypeScript (strict), Tailwind CSS 4, Zustand, React Hook Form with Zod, libphonenumber-js, Supabase (Postgres), Vitest with Testing Library, Playwright with axe-core. Hosted on Vercel.

## Getting started

Developed and tested on Node.js 24.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without Supabase keys the dev server keeps orders in memory (they are lost on restart), so the full checkout works straight away.

### Saving real orders (Supabase)

1. Create a project at [supabase.com](https://supabase.com).
2. In its SQL Editor, run the migrations in order: `supabase/migrations/0001_orders.sql`, `0002_order_view_token.sql`, `0003_stock.sql`, `0004_service_role_grants.sql`.
3. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from Project Settings > API. Never commit `.env.local`.

The service role key is only read on the server (`src/lib/order-store.ts`); Row Level Security is on with no policies, so the public cannot read or write orders or stock. A production build refuses to place orders without these keys rather than losing them.

## Scripts

| Command                       | What it does                                                       |
| ----------------------------- | ------------------------------------------------------------------ |
| `npm run dev`                 | Development server                                                 |
| `npm run build` / `npm start` | Production build and server                                        |
| `npm run lint`                | ESLint                                                             |
| `npm run typecheck`           | Next.js route types, then TypeScript                               |
| `npm test`                    | Unit and component tests (Vitest)                                  |
| `npm run test:e2e`            | End-to-end and accessibility tests (Playwright, desktop and 360px) |
| `npm run format`              | Prettier                                                           |

## Project structure

```
src/app            Routes: /, /shop, /product/[slug], /cart, /checkout, /order/[id], 404 pages
src/components     UI by area: landing, shop, products, cart, checkout, order, layout, shared
src/data           Product catalog and delivery countries
src/lib            Money, catalog sorting, cart rules, validation, order creation and stores
supabase           SQL migrations
tests/e2e          Playwright tests, including the full flow in all four currencies
docs               Spec, test plan, accessibility audit, image prompts
design-system      Design tokens and rules
```

## Documentation

- [docs/CASE-STUDY.md](docs/CASE-STUDY.md): portfolio write-up with key decisions, results and lessons
- [docs/SECURITY-REVIEW.md](docs/SECURITY-REVIEW.md): attacker-style security audit, what was blocked, and the hardening done
- [docs/SPEC.md](docs/SPEC.md): product spec and acceptance criteria
- [docs/TEST-PLAN.md](docs/TEST-PLAN.md): every acceptance criterion mapped to its tests
- [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md): WCAG audit, contrast table and Lighthouse results
- [docs/IMAGE-PROMPTS.md](docs/IMAGE-PROMPTS.md): Google Flow prompts for the product photos
- [design-system/amp-co/MASTER.md](design-system/amp-co/MASTER.md): colours, type and interaction rules

## Production checklist

For a new deployment (all done for amp-co.vercel.app):

- Run all four migrations and set both Supabase variables in Vercel (Preview and Production). `SUPABASE_SERVICE_ROLE_KEY` must be the secret key (`sb_secret_...`), not the publishable one.
- Add a **rate limit rule in the Vercel Firewall** for POST requests to `/checkout` (10 per 10 minutes per IP). The app also has a honeypot field and a per-instance limit, but those are best effort; the firewall rule is the reliable layer.
- Set Deployment Protection to previews only, so production is public.
- Use Node.js 24 in the Vercel project settings, matching development.
- Measure the live site with PageSpeed Insights (see [the audit](docs/ACCESSIBILITY.md) for the launch results).

Product photos come from Google Flow; see [docs/IMAGE-PROMPTS.md](docs/IMAGE-PROMPTS.md) and run `npm run images:import` after adding downloads to `incoming-images/`.

## Known limitations

- The storefront shows stock from the catalog file; the database is the authority at checkout, so a product can look available and then be refused if it sold out.
- No accounts, online payments, emails, admin panel or real shipping (out of scope for version 1; see the spec).
- The Content Security Policy locks every resource to the same origin (no external scripts, objects, framing, or form posts, and no `<base>` hijack), but it keeps `script-src 'unsafe-inline'` because Next streams inline scripts and a nonce would force dynamic rendering. React escaping remains the primary XSS defence; a nonce-based policy is the next step if the site stops relying on static caching.
