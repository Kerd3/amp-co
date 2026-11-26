import { Price } from "@/components/products/Price";
import { CurrencySelector } from "@/components/layout/CurrencySelector";
import { PRODUCTS } from "@/data/products";

// Temporary page for checking the currency switch. Replaced by the landing page in build step 5.
export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Amp &amp; Co.</h1>
        <CurrencySelector />
      </div>
      <ul className="mt-8 divide-y divide-foreground/10">
        {PRODUCTS.map((product) => (
          <li key={product.id} className="flex items-center justify-between gap-4 py-3">
            <span className="min-w-0">{product.name}</span>
            <Price amount={product.price} className="shrink-0 font-medium tabular-nums" />
          </li>
        ))}
      </ul>
    </main>
  );
}
