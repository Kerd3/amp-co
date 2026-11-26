"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { ButtonLink } from "@/components/shared/Button";
import { XIcon } from "@/components/shared/icons";
import { useCartStore } from "@/lib/cart-store";
import { CartLine } from "./CartLine";
import { CartSummary } from "./CartSummary";
import { EmptyCart } from "./EmptyCart";
import { useCart } from "./useCart";

/**
 * Slide-out cart. A native <dialog> opened with showModal() traps focus,
 * closes on Escape and makes the page behind it inert. Focus returns to
 * whatever opened it.
 */
export function MiniCart() {
  const open = useCartStore((state) => state.miniCartOpen);
  const close = useCartStore((state) => state.closeMiniCart);
  const cart = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      openerRef.current = document.activeElement as HTMLElement | null;
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    } else if (!open && dialog.open) {
      if (typeof dialog.close === "function") dialog.close();
      else dialog.removeAttribute("open");
    }
  }, [open]);

  /**
   * A modal dialog keeps focus off the page, but Chrome lets Tab move on to
   * the browser toolbar. Wrap Tab and Shift+Tab so focus stays in the cart.
   */
  const trapTab = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== "Tab") return;
    const focusable = [
      ...event.currentTarget.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ];
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const handleClose = () => {
    close();
    openerRef.current?.focus?.();
    openerRef.current = null;
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="mini-cart-title"
      onClose={handleClose}
      onCancel={handleClose}
      // A click on the backdrop lands on the dialog element itself.
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      onKeyDown={trapTab}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md bg-card p-0 text-foreground shadow-xl transition-transform duration-300 ease-out backdrop:bg-black/40 open:flex open:flex-col starting:open:translate-x-full"
    >
      {/* Contents render only while open, so a closed cart adds nothing to the page. */}
      {open && (
        <>
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 id="mini-cart-title" className="font-heading text-lg font-semibold text-foreground">
              Your cart
              {cart.count > 0 && (
                <span className="ml-2 text-sm font-normal text-muted-foreground tabular-nums">
                  ({cart.count} {cart.count === 1 ? "item" : "items"})
                </span>
              )}
            </h2>
            <button
              type="button"
              onClick={close}
              aria-label="Close cart"
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <XIcon className="size-5" />
            </button>
          </div>

          {cart.isEmpty ? (
            <div className="flex flex-1 items-center justify-center">
              <EmptyCart onShop={close} />
            </div>
          ) : (
            <>
              <ul className="flex-1 divide-y divide-border overflow-y-auto px-5">
                {cart.lines.map((line) => (
                  <CartLine
                    key={`${line.item.productId}:${line.item.color}`}
                    line={line}
                    currency={cart.currency}
                    compact
                    onNavigate={close}
                  />
                ))}
              </ul>
              <div className="border-t border-border px-5 py-5">
                <CartSummary
                  totals={cart}
                  currency={cart.currency}
                  onCheckout={close}
                  secondaryAction={
                    <ButtonLink
                      href="/cart"
                      variant="secondary"
                      size="lg"
                      fullWidth
                      onClick={close}
                    >
                      View cart
                    </ButtonLink>
                  }
                />
              </div>
            </>
          )}
        </>
      )}
    </dialog>
  );
}
