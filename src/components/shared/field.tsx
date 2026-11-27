import type { ReactNode } from "react";
import { FieldError } from "./FieldError";

export type FieldProps = {
  label: string;
  /** Shows "(optional)" after the label. */
  optional?: boolean;
  hint?: string;
  error?: string;
};

/** ids and aria props that tie a control to its label, hint and error. */
export function fieldAria(id: string, { hint, error }: Pick<FieldProps, "hint" | "error">) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ");
  return {
    hintId,
    errorId,
    controlProps: {
      id,
      "aria-invalid": error ? (true as const) : undefined,
      "aria-describedby": describedBy || undefined,
    },
  };
}

export const controlClasses =
  "h-11 w-full rounded-lg border border-input-border bg-card px-3 text-base text-foreground transition-colors duration-150 placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted aria-invalid:border-destructive";

/** Label, control, hint and error stacked in one column. */
export function FieldShell({
  id,
  label,
  optional,
  hint,
  error,
  hintId,
  errorId,
  children,
}: FieldProps & { id: string; hintId: string; errorId: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
        {optional && (
          <>
            {" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </>
        )}
      </label>
      {children}
      {hint && (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      <FieldError id={errorId} message={error} />
    </div>
  );
}
