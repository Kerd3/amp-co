import { BanknoteIcon } from "@/components/shared/icons";

/** Cash-on-delivery notice, with the exact wording from the spec. */
export function CodNotice() {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-surface p-4">
      <BanknoteIcon className="mt-0.5 size-5 shrink-0 text-foreground" />
      <div>
        <p className="font-medium text-foreground">Cash on delivery</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Pay with cash when your order arrives. Please prepare the exact amount.
        </p>
      </div>
    </div>
  );
}
