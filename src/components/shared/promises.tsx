import type { ReactNode } from "react";
import { Price } from "@/components/products/Price";
import { FREE_SHIPPING_THRESHOLD, RETURN_DAYS, WARRANTY_YEARS } from "@/lib/shop-rules";
import { BanknoteIcon, RotateCcwIcon, ShieldCheckIcon, TruckIcon } from "./icons";

/** Store promises shown in the landing TrustBar and the footer. */
export const PROMISES: { icon: typeof TruckIcon; title: string; detail: ReactNode }[] = [
  {
    icon: TruckIcon,
    title: "Free shipping",
    detail: (
      <>
        On orders of <Price amount={FREE_SHIPPING_THRESHOLD} /> or more
      </>
    ),
  },
  { icon: BanknoteIcon, title: "Cash on delivery", detail: "Pay the courier when it arrives" },
  {
    icon: ShieldCheckIcon,
    title: `${WARRANTY_YEARS}-year warranty`,
    detail: "On every Amp & Co. product",
  },
  {
    icon: RotateCcwIcon,
    title: `${RETURN_DAYS}-day returns`,
    detail: "Changed your mind? Send it back",
  },
];
