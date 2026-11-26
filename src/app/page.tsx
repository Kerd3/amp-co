import { Price } from "@/components/products/Price";
import { PRODUCTS } from "@/data/products";

// Temporary page for checking the layout and currency switch. Replaced by the landing page in build step 5.
export default function Home() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="font-heading text-3xl font-bold tracking-tight">Amp &amp; Co.</h1>
      <p className="mt-2 text-muted-foreground">
        Temporary page: the landing page arrives in build step 5.
      </p>
      <ul className="mt-8 divide-y divide-border rounded-lg border border-border bg-card">
        {PRODUCTS.map((product) => (
          <li key={product.id} className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="min-w-0">{product.name}</span>
            <Price amount={product.price} className="shrink-0 font-medium tabular-nums" />
          </li>
        ))}
      </ul>
    </div>
  );
}
