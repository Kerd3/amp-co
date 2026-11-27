# Accessibility and Performance Audit

**Standard:** WCAG 2.1 AA (docs/SPEC.md, "Accessibility and performance") | **Date:** 26 Nov 2026 | **Build:** step 13

## Summary

**Issues found:** 5 | **Critical:** 0 | **Major:** 1 | **Minor:** 4 | **All fixed**

Automated checks run on every test run: `tests/e2e/accessibility.spec.ts` scans each page and key state with axe-core (WCAG 2.1 A and AA rules) at desktop and 360px, and checks reflow at 320px. Manual review covered contrast, keyboard use, focus, touch targets and zoom. Testing with a real screen reader (NVDA, VoiceOver) has not been done yet and is recommended before launch.

## Findings

### Perceivable

| # | Issue | WCAG | Severity | Fix |
| --- | --- | --- | --- | --- |
| 1 | No issues found. All product images have alt text naming product and colour; decorative images and placeholders are hidden from assistive technology. | 1.1.1 | | |

### Operable

| # | Issue | WCAG | Severity | Fix |
| --- | --- | --- | --- | --- |
| 1 | Filter pills were 40px tall, below the design system's 44px for main controls | 2.5.5 (AAA; project rule) | 🟢 Minor | Raised to 44px |
| 2 | Toast dismiss button was 32px | 2.5.5 (AAA; project rule) | 🟢 Minor | Raised to 44px |
| 3 | "Edit cart" link in the checkout summary was only as tall as its text | 2.5.5 (AAA; project rule) | 🟢 Minor | 44px tall tap area |
| 4 | Breadcrumb links were only as tall as their text | 2.5.8 (WCAG 2.2 AA, 24px) | 🟢 Minor | At least 24px tall |

### Understandable

No issues found. Every field has a visible label; errors appear next to the field, are linked with `aria-describedby`, and a focused error summary lists them on submit.

### Robust

| # | Issue | WCAG | Severity | Fix |
| --- | --- | --- | --- | --- |
| 1 | Filter pills and category links had accessible names ("Headphones, 2 products") that did not contain their visible text ("Headphones 2"), so voice control users could not say what they see | 2.5.3 Label in Name | 🟡 Major | Names now start with the visible text ("Headphones 2 products"), with a real space between label and count |

## Color contrast

All pairs computed from the design tokens in `src/app/globals.css`.

| Element | Foreground | Background | Ratio | Required | Pass |
| --- | --- | --- | --- | --- | --- |
| Body text | #09090B | #FAFAFA | 19.06:1 | 4.5:1 | ✅ |
| Secondary text | #475569 | #FAFAFA | 7.26:1 | 4.5:1 | ✅ |
| Secondary text on cards | #475569 | #FFFFFF | 7.58:1 | 4.5:1 | ✅ |
| Secondary text on image wells | #475569 | #F1F5F9 | 6.92:1 | 4.5:1 | ✅ |
| Sold out badge, status pill | #475569 | #E8ECF0 | 6.38:1 | 4.5:1 | ✅ |
| Accent text (eyebrows, 404) | #2563EB | #FAFAFA | 4.95:1 | 4.5:1 | ✅ |
| New badge | #FFFFFF | #2563EB | 5.17:1 | 4.5:1 | ✅ |
| Primary button, Bestseller badge | #FFFFFF | #18181B | 17.72:1 | 4.5:1 | ✅ |
| Faded text on dark banner and pills (70%) | white 70% | #18181B | 9.14:1 | 4.5:1 | ✅ |
| Success text (In stock, discount) | #15803D | #FFFFFF | 5.02:1 | 4.5:1 | ✅ |
| Error text | #DC2626 | #FFFFFF | 4.83:1 | 4.5:1 | ✅ |
| Form control border | #71717A | #FFFFFF | 4.83:1 | 3:1 | ✅ |
| Focus ring | #2563EB | #FAFAFA | 4.95:1 | 3:1 | ✅ |
| Focus ring on dark banner | #2563EB | #18181B | 3.43:1 | 3:1 | ✅ |

## Keyboard navigation

| Element | Tab | Enter / Space | Escape | Arrow keys | Tested |
| --- | --- | --- | --- | --- | --- |
| Skip link | First stop | Moves focus to main content | | | Browser check (step 4) |
| Header links, currency, cart | In order | Follow / open | | Currency: change value | `CurrencySelector.test.tsx`, step 3 browser check |
| Mini cart | Focus stays inside (wraps) | Buttons and links work | Closes, focus returns to cart button | | `cart.spec.ts` |
| Filter pills | One stop each | Toggle (`aria-pressed`) | | | `shop.spec.ts` |
| Colour swatches | One stop for the group | Select | | Move between colours | `product.spec.ts` |
| Quantity stepper | Minus, field, plus | Step / commit typed value | | | `product-view.test.tsx` |
| Checkout form | Fields in visual order | Submit; summary links focus fields | | | `checkout.spec.ts` |

## Screen reader (from accessible names and roles in tests)

| Element | Announced as |
| --- | --- |
| Cart button | "Cart, 3 items, button, collapsed" (has popup dialog) |
| Filter pill | "Speakers 2 products, toggle button, pressed" |
| Product card | "Studio ANC Headphones, link" plus "Available in Black, White and Blue" |
| Sold-out colour | "White, sold out, radio button" |
| Stock change | Announced politely when the colour changes |
| Toasts | Errors assertive (`role="alert"`), others polite (`role="status"`) |
| Error summary | "There are 8 problems", alert, focused after submit |

## Zoom and reflow

No sideways scrolling at 320px (WCAG 1.4.10, equal to 1280px at 400% zoom) on the landing, shop, product, cart and 404 pages, and at 360px on every page including checkout and the order confirmation.

## Lighthouse (mobile)

Lighthouse 12, mobile emulation (simulated slow 4G and 4x CPU slowdown), production build on this machine, median of three runs.

| Page | Performance | Accessibility | Best practices | SEO | LCP (simulated) | LCP (measured) | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Home | 80 | 99 | 100 | 100 | 3.2 s | 0.68 s | 0 |
| Shop | 87 | 98 | 100 | 100 | 3.2 s | 0.69 s | 0 |
| Product | 88 | 99 | 100 | 100 | 3.2 s | 0.67 s | 0 |
| Cart | 85 | 99 | 100 | 100 | 3.0 s | 0.59 s | 0 |
| Checkout (empty, redirects) | 84 | 99 | 100 | 100 | 3.4 s | 0.49 s | 0.100 |

**Changes made in this pass:** the saved-cart check no longer loads Zod and the phone-number library on every page (the phone library now loads only on checkout), and only the basic Latin font files are preloaded.

**Against the spec target (90+ in every category):** Accessibility, Best practices and SEO meet it. Performance does not yet: 80 to 88. The pages paint their largest element in under 0.7 seconds in the real trace; the simulated score is held back by the JavaScript every Next.js and React page ships (about 150 KiB compressed of the roughly 210 KiB), and scores on this machine varied by up to 12 points between runs.

## PageSpeed Insights (production)

Measured on amp-co.vercel.app on 27 November 2026, after launch and with the product photos in place. Lighthouse 13.6 on Google's servers; mobile is an emulated Moto G Power on slow 4G.

| Page | Device | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home | Mobile | 97 | 100 | 100 | 100 | 0.9 s | 2.6 s | 80 ms | 0 |
| Home | Desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.5 s | 20 ms | 0 |
| Shop | Mobile | 99 | 98 | 100 | 100 | 0.9 s | 2.1 s | 20 ms | 0 |
| Shop | Desktop | 100 | 98 | 100 | 100 | 0.3 s | 0.5 s | 20 ms | 0 |
| Product | Mobile | 99 | 100 | 100 | 100 | 0.9 s | 2.1 s | 20 ms | 0 |
| Product | Desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.4 s | 50 ms | 0 |

Every category meets the spec target of 90+ on every page. On Vercel's CDN the Performance score is well above the local runs above.

The shop's 98 for Accessibility came from heading order: the page jumped from the h1 to the product names (h3). The shop now has a visually hidden "Products" h2 above the grid, and the axe tests also run the heading-order rule on every page so this cannot come back unnoticed. Re-measured after the fix: shop mobile 99 / 100 / 100 / 100 (LCP 1.8 s) and desktop 100 in every category.

Remaining suggestions from the report, none of them failing: about 62 KiB of unused JavaScript (the shared Next.js and React bundles), 14 KiB of legacy JavaScript polyfills and one long main-thread task on the home page.
