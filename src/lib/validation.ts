/**
 * Checkout and server-side schemas. This file loads the phone number library,
 * so only the checkout page and the server import it; the email rule and the
 * saved-cart check live in lighter files used on every page.
 */
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { z } from "zod";
import { COUNTRY_CODES, US_STATES, countryName } from "@/data/countries";
import { CART_LIMITS } from "./cart-items";
import { emailSchema } from "./email-schema";

export { emailSchema, newsletterSchema, type NewsletterValues } from "./email-schema";

/** Cart lines sent to the server with an order (same limits as the saved-cart check). */
export const cartItemsSchema = z
  .array(
    z.object({
      productId: z.string().min(1).max(CART_LIMITS.maxIdLength),
      color: z.string().min(1).max(CART_LIMITS.maxColorLength),
      quantity: z.number().int().min(1).max(CART_LIMITS.maxQuantity),
    }),
  )
  .max(CART_LIMITS.maxLines);

/* ------------------------------------------------------------------------ */
/* Checkout. Used in the browser now and again on the server in step 10.    */
/* ------------------------------------------------------------------------ */

/** Hidden anti-bot field on the checkout form; people leave it empty (see orders.ts). */
export const HONEYPOT_FIELD = "extraInfo";

const US_STATE_CODES = new Set<string>(US_STATES.map(([code]) => code));

const POSTAL_PATTERNS: Record<string, { pattern: RegExp; message: string }> = {
  PH: { pattern: /^\d{4}$/, message: "Enter a 4-digit postal code, like 1100." },
  US: { pattern: /^\d{5}$/, message: "Enter a 5-digit ZIP code, like 10001." },
  GB: {
    pattern: /^(GIR ?0AA|[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2})$/i,
    message: "Enter a valid UK postcode, like SW1A 1AA.",
  },
};
const GENERIC_POSTAL = {
  pattern: /^[A-Z0-9][A-Z0-9 -]{1,8}[A-Z0-9]$/i,
  message: "Enter a valid postal code.",
};

/** Counts characters the way people do, so emoji and accented letters count as one. */
const charCount = (value: string) => Array.from(value).length;

const optionalText = (max: number, message: string) =>
  z.string().trim().max(max, { error: message }).optional();

/** "SW1A1AA" or "sw1a 1aa" becomes "SW1A 1AA". */
function normalizePostalCode(country: string, value: string): string {
  const upper = value.trim().toUpperCase();
  if (country !== "GB") return upper;
  const compact = upper.replace(/\s+/g, "");
  return `${compact.slice(0, -3)} ${compact.slice(-3)}`;
}

export const checkoutSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, { error: "Enter your full name." })
      // Skips empty values so a blank name shows only "Enter your full name."
      .refine((v) => v === "" || (charCount(v) >= 2 && charCount(v) <= 80), {
        error: "Your name must be 2 to 80 characters.",
      }),
    phone: z.string().trim().min(1, { error: "Enter your mobile number." }),
    email: emailSchema,
    country: z.enum(COUNTRY_CODES, { error: "Choose your country." }),
    line1: z
      .string()
      .trim()
      .min(1, { error: "Enter your house or unit number and street." })
      .max(120, { error: "Address line 1 must be 120 characters or fewer." }),
    line2: optionalText(120, "Address line 2 must be 120 characters or fewer."),
    barangay: optionalText(80, "Barangay must be 80 characters or fewer."),
    city: z
      .string()
      .trim()
      .min(1, { error: "Enter your city or municipality." })
      .max(80, { error: "City must be 80 characters or fewer." }),
    region: optionalText(80, "This must be 80 characters or fewer."),
    postalCode: z.string().trim().min(1, { error: "Enter your postal code." }),
    notes: optionalText(200, "Delivery notes must be 200 characters or fewer."),
    saveAddress: z.boolean().optional(),
    // Honeypot (HONEYPOT_FIELD). Allowed here so the form can register it; the server
    // rejects any order where it is filled in, and it never reaches the saved order.
    extraInfo: z.string().max(200).optional(),
  })
  .superRefine((values, ctx) => {
    const { country } = values;

    if (values.phone) {
      const phone = parsePhoneNumberFromString(values.phone, country);
      if (!phone?.isValid()) {
        ctx.addIssue({
          code: "custom",
          path: ["phone"],
          message: `Enter a valid mobile number for ${countryName(country)}.`,
        });
      }
    }

    if (country === "PH" && !values.barangay) {
      ctx.addIssue({ code: "custom", path: ["barangay"], message: "Enter your barangay." });
    }

    if (country === "PH" && !values.region) {
      ctx.addIssue({ code: "custom", path: ["region"], message: "Enter your province." });
    }
    if (country === "US" && !US_STATE_CODES.has(values.region ?? "")) {
      ctx.addIssue({ code: "custom", path: ["region"], message: "Choose your state." });
    }

    if (values.postalCode) {
      const rule = POSTAL_PATTERNS[country] ?? GENERIC_POSTAL;
      if (!rule.pattern.test(values.postalCode)) {
        ctx.addIssue({ code: "custom", path: ["postalCode"], message: rule.message });
      }
    }
  })
  .transform((values) => {
    const blankToUndefined = (value?: string) => (value ? value : undefined);
    return {
      customer: {
        fullName: values.fullName,
        // Stored in international format, for example +639171234567.
        phone: parsePhoneNumberFromString(values.phone, values.country)!.number as string,
        email: values.email,
      },
      address: {
        country: values.country,
        line1: values.line1,
        line2: blankToUndefined(values.line2),
        barangay: values.country === "PH" ? values.barangay : undefined,
        city: values.city,
        region: blankToUndefined(values.region),
        postalCode: normalizePostalCode(values.country, values.postalCode),
        notes: blankToUndefined(values.notes),
      },
      saveAddress: values.saveAddress ?? false,
    };
  });

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutValues = z.output<typeof checkoutSchema>;

/** Address fields kept in the browser when "Save address for next time" is ticked. */
export const savedAddressSchema = z.object({
  country: z.enum(COUNTRY_CODES),
  line1: z.string().max(120),
  line2: z.string().max(120).optional(),
  barangay: z.string().max(80).optional(),
  city: z.string().max(80),
  region: z.string().max(80).optional(),
  postalCode: z.string().max(16),
  notes: z.string().max(200).optional(),
});

export type SavedAddress = z.infer<typeof savedAddressSchema>;
