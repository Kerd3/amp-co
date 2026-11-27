import { NotFoundView } from "@/components/shared/NotFoundView";

export default function OrderNotFound() {
  return (
    <NotFoundView
      title="We can't find that order"
      message="Order links are private, so they only work exactly as shown after checkout. Check that you copied the whole link, including the part after the question mark."
    />
  );
}
