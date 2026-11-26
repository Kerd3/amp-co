/**
 * Placeholder while the shop reads the URL on a full page load. Same layout
 * as the real grid so nothing shifts when it swaps in.
 */
export function ShopSkeleton() {
  return (
    <div aria-busy="true">
      <p className="sr-only" role="status">
        Loading products
      </p>
      <div aria-hidden="true">
        <div className="h-9 w-48 animate-pulse rounded-md bg-muted sm:h-10" />
        <div className="mt-3 h-5 w-24 animate-pulse rounded-md bg-muted" />
        <div className="mt-8 flex flex-wrap gap-2 border-b border-border pb-6">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-10 w-24 animate-pulse rounded-full bg-muted" />
          ))}
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <li key={i}>
              <div className="aspect-square animate-pulse rounded-lg bg-surface" />
              <div className="mt-3 h-3 w-16 animate-pulse rounded bg-muted" />
              <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-muted" />
              <div className="mt-3 h-4 w-12 animate-pulse rounded bg-muted" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
