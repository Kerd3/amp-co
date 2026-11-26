import { ButtonLink } from "@/components/shared/Button";
import { ShoppingBagIcon } from "@/components/shared/icons";

export function EmptyCart({ onShop }: { onShop?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-12 text-center">
      <span className="inline-flex size-14 items-center justify-center rounded-full bg-surface">
        <ShoppingBagIcon className="size-7 text-muted-foreground" />
      </span>
      <div>
        <p className="font-heading text-lg font-semibold text-foreground">Your cart is empty</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Find something you like and it will show up here.
        </p>
      </div>
      <ButtonLink href="/shop" variant="secondary" onClick={onShop}>
        Start shopping
      </ButtonLink>
    </div>
  );
}
