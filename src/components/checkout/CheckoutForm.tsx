"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/shared/Button";
import { Checkbox } from "@/components/shared/Checkbox";
import { ErrorSummary, type SummaryError } from "@/components/shared/ErrorSummary";
import { AlertCircleIcon } from "@/components/shared/icons";
import { Input } from "@/components/shared/Input";
import { DEFAULT_COUNTRY, addressLabels } from "@/data/countries";
import { checkoutSchema, type CheckoutInput, type CheckoutValues } from "@/lib/validation";
import { AddressFields, fieldId } from "./AddressFields";
import { CodNotice } from "./CodNotice";
import { loadSavedAddress, storeSavedAddress } from "./saved-address";

export const EMPTY_CHECKOUT: CheckoutInput = {
  fullName: "",
  phone: "",
  email: "",
  country: DEFAULT_COUNTRY,
  line1: "",
  line2: "",
  barangay: "",
  city: "",
  region: "",
  postalCode: "",
  notes: "",
  saveAddress: false,
  extraInfo: "",
};

/** Field order for the error summary: the same order as on screen. */
const FIELD_ORDER: (keyof CheckoutInput)[] = [
  "fullName",
  "phone",
  "email",
  "country",
  "line1",
  "line2",
  "barangay",
  "city",
  "region",
  "postalCode",
  "notes",
];

/** values: parsed form; raw: the form exactly as typed, which the server validates again. */
export type PlaceOrderHandler = (
  values: CheckoutValues,
  raw: CheckoutInput,
) => Promise<void> | void;

type CheckoutFormProps = {
  onPlaceOrder: PlaceOrderHandler;
  /** Shown on the button, for example "₱6,297". */
  totalLabel: string;
  /** True when the cart has sold-out items; checkout waits until they are removed. */
  blocked: boolean;
};

export function CheckoutForm({ onPlaceOrder, totalLabel, blocked }: CheckoutFormProps) {
  const methods = useForm<CheckoutInput, unknown, CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    // Errors appear when a field loses focus, then update as the shopper types.
    mode: "onTouched",
    // Focus goes to the error summary instead of the first field.
    shouldFocusError: false,
    defaultValues: EMPTY_CHECKOUT,
  });
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = methods;

  const summaryRef = useRef<HTMLDivElement>(null);
  const [failedSubmits, setFailedSubmits] = useState(0);
  // Blocks a second submit before React re-renders the disabled button.
  const submitting = useRef(false);

  // Prefill a saved address once, in the browser.
  useEffect(() => {
    const saved = loadSavedAddress();
    if (saved) reset({ ...EMPTY_CHECKOUT, ...saved, saveAddress: true });
  }, [reset]);

  // Focus the summary once per failed submit, as soon as it is on the page. The errors can
  // arrive a render after the counter, so this checks after every render.
  const focusedForSubmit = useRef(0);
  useEffect(() => {
    if (failedSubmits > focusedForSubmit.current && summaryRef.current) {
      focusedForSubmit.current = failedSubmits;
      summaryRef.current.focus();
    }
  });

  // handleSubmit is called inside the event handler, so the ref is only read on submit.
  const onSubmit = (event: FormEvent<HTMLFormElement>) =>
    handleSubmit(
      async (values) => {
        if (submitting.current) return;
        submitting.current = true;
        try {
          storeSavedAddress(values.saveAddress ? values.address : null);
          await onPlaceOrder(values, methods.getValues());
        } finally {
          submitting.current = false;
        }
      },
      () => setFailedSubmits((n) => n + 1),
    )(event);

  // Shown from the first failed submit. Keyed on our own counter, which updates in the same
  // render as the errors (React Hook Form raises submitCount a render later).
  const summaryErrors: SummaryError[] =
    failedSubmits > 0
      ? FIELD_ORDER.flatMap((name) => {
          const message = errors[name]?.message;
          return message ? [{ fieldId: fieldId(name), message }] : [];
        })
      : [];

  const country = useWatch({ control, name: "country" });
  const phoneHint = addressLabels(country).phoneHint;

  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
        <ErrorSummary ref={summaryRef} errors={summaryErrors} />

        <fieldset className="flex flex-col gap-5">
          <legend className="mb-5 font-heading text-lg font-semibold text-foreground">
            Contact
          </legend>
          <Input
            id={fieldId("fullName")}
            label="Full name"
            autoComplete="name"
            error={errors.fullName?.message}
            {...register("fullName")}
          />
          <Input
            id={fieldId("phone")}
            label="Mobile number"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            hint={phoneHint}
            error={errors.phone?.message}
            {...register("phone")}
          />
          <Input
            id={fieldId("email")}
            label="Email"
            type="email"
            inputMode="email"
            autoComplete="email"
            hint="We show your order confirmation on screen; no emails are sent in this demo."
            error={errors.email?.message}
            {...register("email")}
          />
        </fieldset>

        <AddressFields />

        {/* Anti-bot honeypot: off-screen, out of the tab order and hidden from assistive
            technology. People never fill it; bots that fill every field do (see orders.ts). */}
        <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
          <label htmlFor={fieldId("extraInfo")}>Leave this field empty</label>
          <input
            id={fieldId("extraInfo")}
            type="text"
            tabIndex={-1}
            autoComplete="off"
            {...register("extraInfo")}
          />
        </div>

        <Checkbox
          label="Save address for next time"
          hint="Stored in this browser only."
          {...register("saveAddress")}
        />

        <CodNotice />

        {blocked && (
          <p className="flex items-start gap-2 text-sm font-medium text-destructive" role="alert">
            <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
            <span>
              Some items in your cart are no longer available.{" "}
              <Link href="/cart" className="underline underline-offset-4">
                Review your cart
              </Link>{" "}
              to continue.
            </span>
          </p>
        )}

        <Button type="submit" size="lg" fullWidth loading={isSubmitting} disabled={blocked}>
          {isSubmitting ? "Placing order..." : `Place order (${totalLabel})`}
        </Button>
      </form>
    </FormProvider>
  );
}
