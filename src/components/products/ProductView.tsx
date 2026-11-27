"use client";

import { useState } from "react";
import { Button } from "@/components/shared/Button";
import { ShoppingBagIcon } from "@/components/shared/icons";
import { PROMISES } from "@/components/shared/promises";
import { useCartStore } from "@/lib/cart-store";
import { clampQuantity, defaultColor } from "@/lib/product-page";
import { showToast } from "@/lib/toast-store";
import type { Product } from "@/lib/types";
import { Badge } from "./Badge";
import { ColorPicker } from "./ColorPicker";
import { Price } from "./Price";
import { ProductGallery } from "./ProductGallery";
import { QuantityStepper } from "./QuantityStepper";
import { StockStatus } from "./StockStatus";

export type AddToCartRequest = { productId: string; color: string; quantity: number };

type ProductViewProps = {
  product: Product;
  categoryName: string;
  /** Resolved image paths per colour name, one per view; null when missing. */
  images: Record<string, (string | null)[]>;
  /** Defaults to the cart store; tests can pass their own. */
  onAddToCart?: (request: AddToCartRequest) => void;
};

/** Adds to the cart, opens the mini cart, and explains when stock limits the quantity. */
function addToCartAndOpen(request: AddToCartRequest) {
  const { add, openMiniCart } = useCartStore.getState();
  const result = add(request);
  if (result.added > 0) openMiniCart();
  if (result.capped) {
    showToast(
      result.added > 0
        ? `Only ${result.added} more could be added: your cart now has all we have in stock.`
        : "Your cart already has all we have in stock of this colour.",
      "info",
    );
  }
}

/** Gallery plus the buy box: colour, stock, quantity and Add to cart. */
export function ProductView({
  product,
  categoryName,
  images,
  onAddToCart = addToCartAndOpen,
}: ProductViewProps) {
  const [colorName, setColorName] = useState(() => defaultColor(product).name);
  const [quantity, setQuantity] = useState(1);
  const color = product.colors.find((c) => c.name === colorName) ?? product.colors[0];
  const soldOut = color.stock === 0;

  const selectColor = (name: string) => {
    const next = product.colors.find((c) => c.name === name);
    setColorName(name);
    if (next) setQuantity((q) => clampQuantity(q, next.stock));
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
      <ProductGallery
        key={color.name}
        productName={product.name}
        colorName={color.name}
        images={images[color.name] ?? []}
      />

      <div className="flex flex-col">
        <p className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
          {categoryName}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-balance text-foreground sm:text-4xl">
            {product.name}
          </h1>
          {product.badge && <Badge variant={product.badge} />}
        </div>
        <Price
          amount={product.salePrice ?? product.price}
          className="mt-4 text-2xl font-semibold text-foreground tabular-nums"
        />

        <div className="mt-8 flex flex-col gap-6">
          <ColorPicker colors={product.colors} value={color.name} onChange={selectColor} />

          <div aria-live="polite">
            <StockStatus stock={color.stock} />
          </div>

          <QuantityStepper
            value={quantity}
            max={color.stock}
            onChange={setQuantity}
            disabled={soldOut}
          />

          <Button
            size="lg"
            fullWidth
            disabled={soldOut}
            onClick={() => onAddToCart({ productId: product.id, color: color.name, quantity })}
          >
            <ShoppingBagIcon className="size-5" />
            Add to cart
          </Button>
          {soldOut && (
            <p className="-mt-3 text-sm text-muted-foreground">
              {product.colors.some((c) => c.stock > 0)
                ? "This colour is sold out. Pick another colour above."
                : "Sold out in every colour for now."}
            </p>
          )}
        </div>

        <ul className="mt-8 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
          {PROMISES.map(({ icon: Icon, title, detail }) => (
            <li key={title} className="flex items-start gap-3 text-sm">
              <Icon className="mt-0.5 size-5 shrink-0 text-foreground" />
              <span>
                <span className="block font-medium text-foreground">{title}</span>
                <span className="text-muted-foreground">{detail}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
