import { z } from "zod";

/**
 * Shared email rule: the newsletter and checkout. Kept apart from the checkout
 * schema so pages with only a newsletter form do not load the phone library.
 */
export const emailSchema = z
  .string()
  .trim()
  .min(1, { error: "Enter your email address." })
  .max(254, { error: "That email address is too long." })
  .pipe(z.email({ error: "Enter a valid email address, like name@example.com." }));

export const newsletterSchema = z.object({ email: emailSchema });

export type NewsletterValues = z.infer<typeof newsletterSchema>;
