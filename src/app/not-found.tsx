import type { Metadata } from "next";
import { NotFoundView } from "@/components/shared/NotFoundView";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <NotFoundView
      title="We can't find that page"
      message="The link may be old or mistyped. Our products are all one click away."
    />
  );
}
