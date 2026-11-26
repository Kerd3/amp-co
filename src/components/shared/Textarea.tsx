import { useId, type ComponentProps } from "react";
import { FieldShell, controlClasses, fieldAria, type FieldProps } from "./field";

type TextareaProps = ComponentProps<"textarea"> &
  FieldProps & {
    /** Current length, shown as "12 / 200" when maxLength is set. */
    length?: number;
  };

export function Textarea({
  label,
  optional,
  hint,
  error,
  id,
  className = "",
  length,
  maxLength,
  ...props
}: TextareaProps) {
  const autoId = useId();
  const { hintId, errorId, controlProps } = fieldAria(id ?? autoId, { hint, error });
  return (
    <FieldShell
      id={controlProps.id}
      label={label}
      optional={optional}
      hint={hint}
      error={error}
      hintId={hintId}
      errorId={errorId}
    >
      <textarea
        rows={3}
        maxLength={maxLength}
        className={`${controlClasses} h-auto min-h-24 resize-y py-2.5 ${className}`}
        {...controlProps}
        {...props}
      />
      {maxLength !== undefined && length !== undefined && (
        <p
          className="-mt-1 text-right text-xs text-muted-foreground tabular-nums"
          aria-hidden="true"
        >
          {length} / {maxLength}
        </p>
      )}
    </FieldShell>
  );
}
