import { useId, type ComponentProps } from "react";
import { FieldShell, controlClasses, fieldAria, type FieldProps } from "./field";

type InputProps = Omit<ComponentProps<"input">, "children"> & FieldProps;

/** Labelled text input. Works with React Hook Form's register() (ref is a prop in React 19). */
export function Input({ label, optional, hint, error, id, className = "", ...props }: InputProps) {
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
      <input className={`${controlClasses} ${className}`} {...controlProps} {...props} />
    </FieldShell>
  );
}
