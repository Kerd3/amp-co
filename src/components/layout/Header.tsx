import Link from "next/link";
import { CartButton } from "./CartButton";
import { CurrencySelector } from "./CurrencySelector";
import { Logo } from "./Logo";
import { SHOP_LINKS } from "./nav-links";

/**
 * Sticky header. On phones the shop links drop to a second row that scrolls
 * sideways on its own, so the page itself never scrolls horizontally.
 */
export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 px-4 lg:h-16 lg:flex-nowrap">
        <Logo className="order-1 py-1.5 lg:py-0" />

        <nav
          aria-label="Main"
          className="order-3 -mx-4 w-[calc(100%+2rem)] lg:order-2 lg:mx-0 lg:w-auto lg:flex-1"
        >
          <ul className="flex gap-1 overflow-x-auto px-3 pb-2 [mask-image:linear-gradient(to_right,black_80%,transparent)] [scrollbar-width:none] lg:overflow-visible lg:p-0 lg:[mask-image:none]">
            {SHOP_LINKS.map((link) => (
              <li key={link.href} className="shrink-0">
                <Link
                  href={link.href}
                  className="inline-flex h-11 items-center rounded-lg px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="order-2 ml-auto flex items-center gap-2 py-1.5 lg:order-3 lg:py-0">
          <CurrencySelector />
          {/* Count comes from the cart store in build step 8. */}
          <CartButton count={0} />
        </div>
      </div>
    </header>
  );
}
