"use client";

import type { Ref } from "react";
import { AlertCircleIcon } from "./icons";

export type SummaryError = { fieldId: string; message: string };

/**
 * Lists every form error at the top, each linking to its field. The form
 * moves focus here after a failed submit (not on every blur); inline errors
 * stay next to the fields too.
 */
export function ErrorSummary({
  errors,
  ref,
}: {
  errors: SummaryError[];
  ref?: Ref<HTMLDivElement>;
}) {
  if (errors.length === 0) return null;
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      aria-labelledby="error-summary-title"
      className="rounded-lg border-2 border-destructive bg-card p-4 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <h2
        id="error-summary-title"
        className="flex items-center gap-2 font-heading font-semibold text-foreground"
      >
        <AlertCircleIcon className="size-5 text-destructive" />
        {errors.length === 1 ? "There is a problem" : `There are ${errors.length} problems`}
      </h2>
      <ul className="mt-2 flex flex-col gap-1 pl-7 text-sm">
        {errors.map((error) => (
          <li key={error.fieldId}>
            <a
              href={`#${error.fieldId}`}
              onClick={(event) => {
                const field = document.getElementById(error.fieldId);
                if (!field) return;
                event.preventDefault();
                field.focus();
                field.scrollIntoView?.({ block: "center" });
              }}
              className="rounded-sm text-destructive underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {error.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
