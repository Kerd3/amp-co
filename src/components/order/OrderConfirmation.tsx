import { parsePhoneNumberFromString } from "libphonenumber-js";
import { ButtonLink } from "@/components/shared/Button";
import { BanknoteIcon, CheckCircleIcon } from "@/components/shared/icons";
import { countryName } from "@/data/countries";
import { formatMoney } from "@/lib/money";
import { BUNDLE_DISCOUNT_PERCENT } from "@/lib/shop-rules";
import type { Order } from "@/lib/types";

export const STATUS_LABELS: Record<Order["status"], string> = {
  pending: "Pending confirmation",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const sectionTitle = "font-heading text-lg font-semibold text-foreground";

/**
 * Order confirmation. Amounts use the currency the order was placed in, not
 * the one selected in the header, so a placed order never changes (spec).
 */
export function OrderConfirmation({ order }: { order: Order }) {
  const money = (amount: number) => formatMoney(amount, order.currency);
  const firstName = order.customer.fullName.split(/\s+/)[0];
  // Stored as +639171234567; shown as +63 917 123 4567.
  const phone =
    parsePhoneNumberFromString(order.customer.phone)?.formatInternational() ?? order.customer.phone;
  const { address } = order;
  const addressLines = [
    address.line1,
    address.line2,
    address.barangay ? `Barangay ${address.barangay}` : undefined,
    [address.city, address.region].filter(Boolean).join(", "),
    `${address.postalCode} ${countryName(address.country)}`,
  ].filter(Boolean);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <header className="flex flex-col items-start gap-3">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-surface">
          <CheckCircleIcon className="size-7 text-success" />
        </span>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-balance text-foreground sm:text-4xl">
          Thank you, {firstName}! Your order is placed.
        </h1>
        <p className="text-muted-foreground">
          We&apos;ll be in touch to confirm it. Keep this page: its link is private and shows your
          order any time.
        </p>
      </header>

      <section
        aria-label="Order status"
        className="grid gap-4 rounded-lg border border-border bg-card p-5 sm:grid-cols-3"
      >
        <div>
          <p className="text-sm text-muted-foreground">Order number</p>
          <p className="mt-1 font-heading text-lg font-semibold break-all text-foreground tabular-nums">
            {order.id}
          </p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">Status</p>
          <p className="mt-1 inline-flex h-7 items-center rounded-full bg-muted px-3 text-sm font-semibold text-foreground">
            {STATUS_LABELS[order.status]}
          </p>
        </div>
        <div>
          <p className="text-sm text-muted-foreground">To pay on delivery</p>
          <p className="mt-1 font-heading text-lg font-semibold text-foreground tabular-nums">
            {money(order.total)}
          </p>
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-lg border border-border bg-surface p-4">
        <BanknoteIcon className="mt-0.5 size-5 shrink-0 text-foreground" />
        <p className="text-sm text-foreground">
          Pay <span className="font-semibold">{money(order.total)}</span> in cash when your order
          arrives. Please prepare the exact amount.
        </p>
      </div>

      <section aria-labelledby="items-heading">
        <h2 id="items-heading" className={sectionTitle}>
          Items
        </h2>
        <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-card">
          {order.items.map((item) => (
            <li
              key={`${item.productId}:${item.color}`}
              className="flex justify-between gap-4 px-4 py-3 text-sm"
            >
              <span className="min-w-0">
                <span className="font-medium text-foreground">{item.name}</span>
                <span className="block text-muted-foreground">
                  {item.color} &times; {item.quantity}
                </span>
              </span>
              <span className="shrink-0 text-foreground tabular-nums">
                {money(item.unitPrice * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 flex flex-col gap-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="text-foreground tabular-nums">{money(order.subtotal)}</dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">
                Bundle discount ({BUNDLE_DISCOUNT_PERCENT}%)
              </dt>
              <dd className="text-success tabular-nums">&minus;{money(order.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Shipping</dt>
            <dd className="text-foreground tabular-nums">
              {order.shipping === 0 ? "Free" : money(order.shipping)}
            </dd>
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-border pt-3">
            <dt className="font-semibold text-foreground">Amount to pay on delivery</dt>
            <dd className="text-lg font-semibold text-foreground tabular-nums">
              {money(order.total)}
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="delivery-heading" className="grid gap-6 sm:grid-cols-2">
        <div>
          <h2 id="delivery-heading" className={sectionTitle}>
            Delivery address
          </h2>
          <address className="mt-3 text-sm leading-relaxed text-foreground not-italic">
            <span className="block font-medium">{order.customer.fullName}</span>
            {addressLines.map((line) => (
              <span key={line} className="block break-words">
                {line}
              </span>
            ))}
          </address>
          {address.notes && (
            <p className="mt-3 text-sm break-words text-muted-foreground">
              <span className="font-medium text-foreground">Delivery notes:</span> {address.notes}
            </p>
          )}
        </div>
        <div>
          <h2 className={sectionTitle}>Contact</h2>
          <p className="mt-3 text-sm text-foreground">{phone}</p>
          <p className="text-sm break-all text-foreground">{order.customer.email}</p>
        </div>
      </section>

      <section aria-labelledby="next-heading">
        <h2 id="next-heading" className={sectionTitle}>
          What happens next
        </h2>
        <ol className="mt-3 flex flex-col gap-3 text-sm text-foreground">
          {[
            `We call or text ${phone} to confirm your order and delivery details.`,
            "Once it is confirmed, we pack your order and hand it to the courier.",
            `When it arrives, pay the courier ${money(order.total)} in cash.`,
          ].map((step, index) => (
            <li key={step} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-on-primary"
              >
                {index + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-xs text-muted-foreground">
          This is a portfolio project: no real order is shipped and no one will call.
        </p>
      </section>

      <div>
        <ButtonLink href="/shop" size="lg">
          Continue shopping
        </ButtonLink>
      </div>
    </div>
  );
}
