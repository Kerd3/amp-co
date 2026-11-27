# Amp & Co. Design System (Master)

Source of truth for all UI. Page files in `design-system/amp-co/pages/` override this file when they exist. Tokens live in `src/app/globals.css` (`@theme`); use the Tailwind token classes, never raw hex in components.

Built with the ui-ux-pro-max skill: style "Minimalism and Swiss Style", palette "Monochrome + blue accent", font pairing "Tech Startup". Chosen to sit cleanly around product photos shot on a light grey (#F1F5F9) background.

## Style

Clean, spacious, functional. High contrast text, generous white space, grid-based layouts, one accent colour. Light mode only in v1 (product photos are on light grey and would look boxed on a dark page).

## Colours

| Token            | Hex     | Tailwind class             | Use                                                          |
| ---------------- | ------- | -------------------------- | ------------------------------------------------------------ |
| background       | #FAFAFA | `bg-background`            | Page background                                              |
| foreground       | #09090B | `text-foreground`          | Body text, headings                                          |
| card             | #FFFFFF | `bg-card`                  | Header, footer, panels, inputs                               |
| surface          | #F1F5F9 | `bg-surface`               | Product image wells (matches the photo background)           |
| primary          | #18181B | `bg-primary`               | Main buttons (Add to cart, Checkout)                         |
| on-primary       | #FFFFFF | `text-on-primary`          | Text on primary                                              |
| accent           | #2563EB | `text-accent`, `bg-accent` | Links on hover, badges, highlights. Use sparingly            |
| on-accent        | #FFFFFF | `text-on-accent`           | Text on accent                                               |
| muted            | #E8ECF0 | `bg-muted`                 | Subtle fills, hover backgrounds                              |
| muted-foreground | #475569 | `text-muted-foreground`    | Secondary text (7.0:1 on background)                         |
| border           | #E4E4E7 | `border-border`            | Dividers, card and input borders                             |
| input-border     | #71717A | `border-input-border`      | Form control borders (4.8:1 on white, above the 3:1 minimum) |
| destructive      | #DC2626 | `text-destructive`         | Errors (4.8:1 on white)                                      |
| success          | #15803D | `text-success`             | In stock, confirmations (5.0:1 on white)                     |
| ring             | #2563EB | `outline-ring`             | Focus rings                                                  |

## Typography

| Role           | Font                       | Notes                 |
| -------------- | -------------------------- | --------------------- |
| Headings, logo | Space Grotesk (500 to 700) | `font-heading`        |
| Body, UI       | DM Sans (400 to 700)       | `font-sans` (default) |

Base size 16px, line height 1.5. Form controls are at least 16px so iOS does not zoom on focus. Use `tabular-nums` for prices and quantities.

## Spacing, shape and depth

- Tailwind spacing scale; page gutter 16px on phones (`px-4`), max content width 1280px (`max-w-7xl`).
- Radius: 8px for controls and cards (`rounded-lg`), full for pills and badges.
- Depth: borders first; shadows only for floating layers (mini cart, toasts): `shadow-lg`.

## Interaction

- Every control: visible focus ring (`focus-visible:outline-2 outline-offset-2 outline-ring`), pointer cursor, hover change in 150 to 200 ms.
- Touch targets at least 44 x 44 px for primary controls.
- Motion is subtle (fade or 8 to 12px slide, 150 to 300 ms) and off under `prefers-reduced-motion`.
- Icons: inline SVG (Lucide style, 1.75 stroke), never emoji. Decorative icons get `aria-hidden`; icon-only buttons get an `aria-label`.

## Layout

- Works from 360px to 1440px with no horizontal page scroll.
- Sticky header; `scroll-padding-top` matches its height.
- Skip link to `#main` as the first focusable element.
