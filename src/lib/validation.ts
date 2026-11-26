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
