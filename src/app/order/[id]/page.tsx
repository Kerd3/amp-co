import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderConfirmation } from "@/components/order/OrderConfirmation";
import { getOrderForView } from "@/lib/order-store";

export const metadata: Metadata = {
  title: "Your order",
  // Private page: keep it out of search results and never send its link (with the
  // token) to other sites in the Referer header.
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

async function OrderDetails({ params, searchParams }: PageProps<"/order/[id]">) {
  const { id } = await params;
  const { token } = await searchParams;
  // Next has already decoded the id; decoding again could throw on a stray "%".
  const order = await getOrderForView(id, typeof token === "string" ? token : "");
  if (!order) notFound();
  return <OrderConfirmation order={order} />;
}

function OrderSkeleton() {
  return (
    <div aria-busy="true" className="mx-auto w-full max-w-3xl">
      <p className="sr-only" role="status">
        Loading your order
      </p>
      <div aria-hidden="true" className="flex flex-col gap-4">
        <div className="size-12 animate-pulse rounded-full bg-muted" />
        <div className="h-10 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-24 animate-pulse rounded-lg bg-muted" />
        <div className="h-40 animate-pulse rounded-lg bg-muted" />
      </div>
    </div>
  );
}

/**
 * Order confirmation, loaded from its number plus the private token in the
 * link, so refreshing keeps working. The order is read at request time, so it
 * sits inside Suspense (Next 16 Cache Components).
 */
export default function OrderPage(props: PageProps<"/order/[id]">) {
  return (
    <div className="w-full px-4 py-10 sm:py-12">
      <Suspense fallback={<OrderSkeleton />}>
        <OrderDetails {...props} />
      </Suspense>
    </div>
  );
}
