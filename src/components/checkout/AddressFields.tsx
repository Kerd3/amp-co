"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { Input } from "@/components/shared/Input";
import { Select } from "@/components/shared/Select";
import { Textarea } from "@/components/shared/Textarea";
import { COUNTRIES, US_STATES, addressLabels } from "@/data/countries";
import type { CheckoutInput } from "@/lib/validation";

export const fieldId = (name: keyof CheckoutInput) => `checkout-${name}`;

/**
 * Delivery address. The Barangay field shows only for the Philippines, and
 * the region field is a State dropdown for the US and free text elsewhere.
 */
export function AddressFields() {
  const {
    register,
    setValue,
    clearErrors,
    trigger,
    getFieldState,
    control,
    formState: { errors },
  } = useFormContext<CheckoutInput>();

  const country = useWatch({ control, name: "country" });
  const notes = useWatch({ control, name: "notes" }) ?? "";
  const labels = addressLabels(country);

  return (
    <fieldset className="flex flex-col gap-5">
      <legend className="mb-5 font-heading text-lg font-semibold text-foreground">
        Delivery address
      </legend>

      <Select
        id={fieldId("country")}
        label="Country"
        autoComplete="country"
        error={errors.country?.message}
        {...register("country", {
          onChange: () => {
            // Province or state and barangay belong to the old country.
            setValue("region", "");
            setValue("barangay", "");
            clearErrors(["region", "barangay"]);
            // Re-check fields whose rules depend on the country, if already visited.
            const touched = (["phone", "postalCode"] as const).filter(
              (name) => getFieldState(name).isTouched,
            );
            if (touched.length > 0) void trigger(touched);
          },
        })}
      >
        {COUNTRIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name}
          </option>
        ))}
      </Select>

      <Input
        id={fieldId("line1")}
        label="Address line 1"
        hint="House or unit number, building and street"
        autoComplete="address-line1"
        error={errors.line1?.message}
        {...register("line1")}
      />
      <Input
        id={fieldId("line2")}
        label="Address line 2"
        optional
        hint="Subdivision, village or apartment details"
        autoComplete="address-line2"
        error={errors.line2?.message}
        {...register("line2")}
      />

      {country === "PH" && (
        <Input
          id={fieldId("barangay")}
          label="Barangay"
          autoComplete="address-level3"
          error={errors.barangay?.message}
          {...register("barangay")}
        />
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          id={fieldId("city")}
          label={labels.city}
          autoComplete="address-level2"
          error={errors.city?.message}
          {...register("city")}
        />
        {country === "US" ? (
          <Select
            id={fieldId("region")}
            label={labels.region}
            autoComplete="address-level1"
            error={errors.region?.message}
            {...register("region")}
          >
            <option value="">Choose a state</option>
            {US_STATES.map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </Select>
        ) : (
          <Input
            id={fieldId("region")}
            label={labels.region}
            optional={country !== "PH"}
            autoComplete="address-level1"
            error={errors.region?.message}
            {...register("region")}
          />
        )}
      </div>

      <div className="sm:w-1/2 sm:pr-2.5">
        <Input
          id={fieldId("postalCode")}
          label={labels.postal}
          hint={labels.postalHint}
          autoComplete="postal-code"
          inputMode={country === "PH" || country === "US" ? "numeric" : "text"}
          error={errors.postalCode?.message}
          {...register("postalCode")}
        />
      </div>

      <Textarea
        id={fieldId("notes")}
        label="Landmark or delivery notes"
        optional
        hint='For example "blue gate beside the sari-sari store"'
        maxLength={200}
        length={notes.length}
        error={errors.notes?.message}
        {...register("notes")}
      />
    </fieldset>
  );
}
