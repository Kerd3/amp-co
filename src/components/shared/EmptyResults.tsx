import { Button } from "./Button";

type EmptyResultsProps = {
  title: string;
  message: string;
  actionLabel: string;
  onAction: () => void;
  className?: string;
};

/** Shown when a filtered list has nothing in it, with one way out. */
export function EmptyResults({
  title,
  message,
  actionLabel,
  onAction,
  className = "",
}: EmptyResultsProps) {
  return (
    <div
      className={`flex flex-col items-center gap-4 rounded-lg border border-dashed border-input-border bg-card px-6 py-12 text-center ${className}`}
    >
      <p className="font-medium text-foreground">{title}</p>
      <p className="text-sm text-muted-foreground">{message}</p>
      <Button variant="secondary" onClick={onAction}>
        {actionLabel}
      </Button>
    </div>
  );
}
