import { NotFoundView } from "@/components/shared/NotFoundView";

export default function ProductNotFound() {
  return (
    <NotFoundView
      title="This product isn't in our shop"
      message="It may have been renamed or removed. Have a look at what we sell today."
    />
  );
}
