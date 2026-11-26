"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/shared/Button";
import { CheckCircleIcon } from "@/components/shared/icons";
import { Input } from "@/components/shared/Input";
import { newsletterSchema, type NewsletterValues } from "@/lib/email-schema";

/**
 * Newsletter sign-up. This is a portfolio site, so nothing is stored or sent
 * (real emails are out of scope for v1); the form validates and confirms.
 */
export function Newsletter() {
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterValues>({ resolver: zodResolver(newsletterSchema) });

  const onSubmit = handleSubmit(({ email }) => {
    setSubscribedEmail(email);
    reset();
  });

  return (
    <section aria-labelledby="newsletter-heading" className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 lg:grid-cols-2 lg:items-center">
        <div>
          <h2
            id="newsletter-heading"
            className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            Hear about new gear first.
          </h2>
          <p className="mt-2 max-w-md text-muted-foreground">
            One email when something new lands. No spam, and you can unsubscribe anytime.
          </p>
        </div>

        <div aria-live="polite">
          {subscribedEmail ? (
            <div className="flex items-start gap-3 rounded-lg border border-border bg-background p-4">
              <CheckCircleIcon className="mt-0.5 size-5 shrink-0 text-success" />
              <div>
                <p className="font-medium text-foreground">You&apos;re on the list.</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  We&apos;ll write to <span className="break-all">{subscribedEmail}</span>.
                  (Portfolio demo: no emails are sent.)
                </p>
                <button
                  type="button"
                  onClick={() => setSubscribedEmail(null)}
                  className="mt-2 inline-flex min-h-11 cursor-pointer items-center rounded-md text-sm font-medium text-foreground underline underline-offset-4 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Use a different email
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              noValidate
              className="flex flex-col gap-3 sm:flex-row sm:items-start"
            >
              <div className="flex-1">
                <Input
                  label="Email address"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="name@example.com"
                  error={errors.email?.message}
                  {...register("email")}
                />
              </div>
              <Button type="submit" loading={isSubmitting} className="sm:mt-[1.625rem]">
                Subscribe
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
