import { z } from "zod";

/** Shared email rule, used by the newsletter now and checkout in build step 9. */
export const emailSchema = z
  .string()
  .trim()
  .min(1, { error: "Enter your email address." })
  .max(254, { error: "That email address is too long." })
  .pipe(z.email({ error: "Enter a valid email address, like name@example.com." }));

export const newsletterSchema = z.object({ email: emailSchema });

export type NewsletterValues = z.infer<typeof newsletterSchema>;

/** Shape of a saved cart. Anything else in localStorage is treated as tampered. */
export const cartItemsSchema = z
  .array(
    z.object({
      productId: z.string().min(1).max(64),
      color: z.string().min(1).max(32),
      quantity: z.number().int().min(1).max(999),
    }),
  )
  .max(50);
