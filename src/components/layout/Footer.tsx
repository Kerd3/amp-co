import Link from "next/link";
import type { ReactNode } from "react";
import { Price } from "@/components/products/Price";
import { BanknoteIcon, RotateCcwIcon, ShieldCheckIcon, TruckIcon } from "@/components/shared/icons";
import { FREE_SHIPPING_THRESHOLD, RETURN_DAYS, WARRANTY_YEARS } from "@/lib/shop-rules";
import { Logo } from "./Logo";
import { SHOP_LINKS } from "./nav-links";

const PROMISES: { icon: typeof TruckIcon; text: ReactNode }[] = [
  {
    icon: TruckIcon,
    text: (
      <>
        Free shipping on orders of <Price amount={FREE_SHIPPING_THRESHOLD} /> or more
      </>
    ),
  },
  { icon: BanknoteIcon, text: "Pay with cash on delivery" },
  { icon: ShieldCheckIcon, text: `${WARRANTY_YEARS}-year warranty on every product` },
  { icon: RotateCcwIcon, text: `${RETURN_DAYS}-day returns` },
];

const linkClasses =
  "inline-flex min-h-11 items-center rounded-md text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-9";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.5fr]">
        <div className="flex flex-col gap-3">
          <Logo className="self-start" />
          <p className="max-w-xs text-sm text-muted-foreground">
            Headphones, earbuds, wearables, speakers and accessories, designed in-house.
          </p>
        </div>

        <nav aria-label="Shop">
          <h2 className="font-heading text-sm font-semibold text-foreground">Shop</h2>
          <ul className="mt-2 flex flex-col">
            {SHOP_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClasses}>
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/cart" className={linkClasses}>
                Cart
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="font-heading text-sm font-semibold text-foreground">Our promise</h2>
          <ul className="mt-4 flex flex-col gap-3">
            {PROMISES.map(({ icon: Icon, text }, index) => (
              <li key={index} className="flex items-start gap-3 text-sm text-muted-foreground">
                <Icon className="size-5 shrink-0 text-foreground" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-4 py-6 text-xs text-muted-foreground">
          &copy; 2026 Amp &amp; Co. A portfolio project: sample products, no real sales.
        </p>
      </div>
    </footer>
  );
}
