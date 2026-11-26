import { useId, type ComponentProps } from "react";
import { FieldShell, controlClasses, fieldAria, type FieldProps } from "./field";
import { ChevronDownIcon } from "./icons";

type SelectProps = ComponentProps<"select"> & FieldProps;

/** Labelled native select (pass <option> elements as children). */
export function Select({
  label,
  optional,
  hint,
  error,
  id,
  className = "",
  children,
  ...props
}: SelectProps) {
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
      <div className="relative">
        <select
          className={`${controlClasses} cursor-pointer appearance-none pr-10 ${className}`}
          {...controlProps}
          {...props}
        >
          {children}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
      </div>
    </FieldShell>
  );
}
