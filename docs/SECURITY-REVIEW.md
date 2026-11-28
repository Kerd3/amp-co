# Security review

A self-assessment of the live store at [amp-co.vercel.app](https://amp-co.vercel.app), done attacker-style: read the code first, map the attack surface, then test. Tests were non-destructive (static analysis, the project's own test suite, and read-only probes against production), so no real orders were created and the rate limit was never tripped.

**Date:** 28 November 2026 · **Scope:** the deployed Next.js app, its server action, the Supabase order store and `place_order` function, and the HTTP security headers.

**Result:** no exploitable vulnerability found. Sixteen attack classes were blocked. Two improvements were then made (a full Content Security Policy, shipped; a firewall-rule change, documented for the dashboard).

## Threat model

- **No accounts, no stored payment.** Checkout is cash on delivery, so there is no password, card, or session to steal, and a placed order moves no money.
- **The valuable assets** are order records (name, phone, address) in Supabase, and the integrity of prices and stock.
- **The attack surface** is small: a handful of read routes, one server action (`placeOrder`), the order-confirmation route (`/order/[id]`), and the Supabase database behind the service-role key.

## Design that does the heavy lifting

Three decisions remove whole classes of attack before any individual check:

1. **The client never sends a price.** The cart holds only product, colour, quantity and currency. The server re-validates the form with the same Zod schema and recalculates every price, discount and shipping amount from the catalog (`src/lib/orders.ts`, `src/lib/cart.ts`).
2. **The database owns stock.** One Postgres function, `place_order` (`supabase/migrations/0003_stock.sql`), locks stock rows, decrements only where enough remains, and inserts the order in a single transaction.
3. **Order links are capability URLs.** The confirmation page needs the order number *and* a 122-bit random token compared in constant time; a wrong token is indistinguishable from a missing order (`src/lib/order-store.ts`).

## Attacks tested, and the result

Each row is an attack I attempted. "Blocked" means the defence held; where a test in the suite proves it, the test is cited.

| # | Attack | Result | Why it failed |
|---|---|---|---|
| 1 | **Price tampering**: send `unitPrice:1, price:1` in the cart lines | Blocked | Server ignores client prices and recomputes from the catalog. Proven by `orders.test.ts` ("ignores prices and totals sent by the browser" → stored 499900, not 1). |
| 2 | **Negative / overflow totals** | Blocked | Totals are server-computed; the DB has `check (… >= 0)` on every money column. |
| 3 | **Negative / huge quantities, thousands of lines** | Blocked | Zod enforces integer 1–999 and at most 50 lines; quantities are also capped at stock. |
| 4 | **Oversell / buy the last unit twice (race condition)** | Blocked | `place_order` locks rows and decrements only `where quantity >= qty`. Proven by `stock.test.ts` ("only one of two shoppers buys the last units"). |
| 5 | **Order a sold-out item** | Blocked | Rejected by both the catalog pre-check and the database guard. |
| 6 | **IDOR on the order link**: guess `AMP-2026-000001`, with no or a wrong token | Blocked | Live probe returned the "Order links are private / can't find that order" page, never order data. Token compared with `timingSafeEqual`. Proven by `orders.test.ts` (`getOrderForView`). |
| 7 | **SQL injection** via the order id (`AMP' OR 1=1--`) and form fields | Blocked | All database access is parameterized (Supabase RPC and `.eq`); the value simply does not match. |
| 8 | **Stored XSS** via delivery notes / name (`<b>`, `<script>`) | Blocked | React escapes on render; the item name shown comes from the catalog, not the client. |
| 9 | **DOM XSS** via the inline currency script | Blocked | It whitelist-checks the value against the currency list and only sets a `data-currency` attribute, not an HTML sink. |
| 10 | **CSRF**: cross-site POST to the server action | Blocked | No order was placed. Next.js enforces a same-origin check on server actions. |
| 11 | **Secret theft**: scan the HTML and every JS chunk for the service-role key | Blocked | No `sb_secret` / `service_role` / `SUPABASE_SERVICE_ROLE_KEY` in the browser bundle; the project ref never appears client-side (the browser never talks to Supabase). |
| 12 | **Anonymous Supabase read** of `orders` / `stock` | Blocked | REST returns `401 No API key`; Row Level Security is on with no policies and `REVOKE ALL` from the public roles. |
| 13 | **Clickjacking** | Blocked | `frame-ancestors 'none'` and `X-Frame-Options: DENY`. |
| 14 | **MIME sniffing, and token leak via Referer** | Blocked | `X-Content-Type-Options: nosniff`; the order page sets `noindex` and `referrer: no-referrer`. |
| 15 | **Duplicate-order abuse** | Blocked | Each checkout carries an idempotency key; a retry returns the same order. Proven by `checkout-submit.test.tsx`. |
| 16 | **Mass assignment / prototype pollution** | Blocked | The order is built field by field from validated data; `parseCartItems` copies only the known fields. |

No attack succeeded.

## Hardening done after the review

### Content Security Policy (shipped)

**Before:** the CSP set only `frame-ancestors 'none'`. If an XSS had ever slipped past React's escaping, an injected script could load an external payload, exfiltrate data, and hijack navigation unhindered.

**After:** a full same-origin policy (`next.config.ts`):

```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none';
base-uri 'none'; form-action 'self'; frame-ancestors 'none'; frame-src 'none'
```

**Verified on the live site** by injecting five payloads and recording the browser's response:

| Injected payload | Before | After |
|---|---|---|
| External `<script src>` | would run | blocked (`script-src`) |
| `<base href="https://evil…">` | would apply | blocked (`base-uri`) |
| Exfil `<img src="https://evil…">` | would send | blocked (`img-src`) |
| `<object data="https://evil…">` | would embed | blocked (`object-src`) |
| Form POST to an external domain | would exfil | blocked (`form-action`) |

A production build was loaded across every page with zero CSP violations, and currency switching and the cart still work, so the policy adds the backstop without breaking anything.

**Residual, by design:** `script-src` keeps `'unsafe-inline'`, because Next streams ~20 inline scripts per page and a nonce would force dynamic rendering, giving up the static caching the performance scores depend on. React escaping remains the primary XSS defence; a nonce-based policy is the next step if the site stops relying on static caching.

### Rate-limit rule (recommended, dashboard)

The Vercel Firewall rule that limits order attempts is keyed on the path `/checkout`. Next.js dispatches server actions by a header (`next-action`), and the same action can be POSTed to other paths, which a path-scoped rule would miss, leaving only the weak per-instance in-memory limiter. **Recommended:** change the rule's condition to **method `POST` AND header `next-action` exists**, keeping the 10-requests-per-10-minutes-per-IP limit, so it catches the action on any path.

## Notes (not acted on)

- **Honeypot and the in-memory limiter are best-effort** (already documented). With cash on delivery and manual confirmation, low-volume spam costs nothing but cleanup; the firewall rule above is the real control.
- **The order page returns HTTP 200** (with `noindex`) for a missing or wrong-token order instead of 404, a Cache Components quirk. No data leaks; it is a monitoring nit.
- **The idempotency key is a second capability** that unlocks an order's token, but it is a 122-bit random UUID, generated in the browser and never exposed, so there is nothing to guess.
