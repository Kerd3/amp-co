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
- Follow the design system in design-system/amp-co/MASTER.md; use its token classes (bg-primary, text-muted-foreground, ...), never raw hex in components.

## Commands
npm run dev · npm run lint · npm run typecheck · npm test · npm run test:e2e · npm run format

## Skills at each step
| Step | Skill |
| --- | --- |
| Architecture check before coding | engineering:system-design, engineering:architecture |
| Building UI that matches the design | ui-ux-pro-max, frontend-design |
| Button labels, errors, empty states | design:ux-copy |
| Test plan from the acceptance criteria | engineering:testing-strategy |
| Fixing bugs | engineering:debug |
| Review before each merge | engineering:code-review |
| Accessibility audit | design:accessibility-review |
| README and portfolio write-up | engineering:documentation |
| Before going live on Vercel | engineering:deploy-checklist |

## Product images
Generated in Google Flow. Prompts, colours and file names: docs/IMAGE-PROMPTS.md. Files go in public/images/ (products, hero, categories, lifestyle).

## Next.js version notes
@AGENTS.md
