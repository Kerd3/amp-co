"use client";

import { useEffect } from "react";
import { TOAST_DURATION_MS, useToastStore, type Toast as ToastData } from "@/lib/toast-store";
import { AlertCircleIcon, CheckCircleIcon, XIcon } from "./icons";

function ToastItem({ toast }: { toast: ToastData }) {
  const dismiss = useToastStore((state) => state.dismissToast);

  useEffect(() => {
    if (toast.tone === "error") return;
    const timer = window.setTimeout(() => dismiss(toast.id), TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [toast.id, toast.tone, dismiss]);

  const Icon = toast.tone === "error" ? AlertCircleIcon : CheckCircleIcon;
  const iconColor =
    toast.tone === "error"
      ? "text-destructive"
      : toast.tone === "success"
        ? "text-success"
        : "text-accent";

  return (
    <li className="pointer-events-auto flex w-full items-start gap-3 rounded-lg border border-border bg-card p-3 pl-4 shadow-lg transition duration-200 starting:translate-y-2 starting:opacity-0">
      <Icon className={`mt-0.5 size-5 shrink-0 ${iconColor}`} />
      <p className="min-w-0 flex-1 py-0.5 text-sm text-foreground">{toast.message}</p>
      <button
        type="button"
        onClick={() => dismiss(toast.id)}
        aria-label="Dismiss notification"
        className="-my-2.5 -mr-1.5 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <XIcon className="size-4" />
      </button>
    </li>
  );
}

/**
 * Renders toasts in two live regions that are always present, so screen
 * readers announce new messages: errors assertively, the rest politely.
 */
export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const errors = toasts.filter((t) => t.tone === "error");
  const others = toasts.filter((t) => t.tone !== "error");
  const listClasses = "flex flex-col gap-2";

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2 sm:right-4 sm:left-auto sm:w-96">
      <ul role="alert" aria-live="assertive" className={listClasses}>
        {errors.map((toast) => (
          <ToastItem key={toast.id} toast={toast} />
        ))}
      </ul>
      <ul role="status" aria-live="polite" className={listClasses}>
        {others.map((toast) => (
          <ToastItem key={toast.id} toast={toast} />
        ))}
      </ul>
    </div>
  );
}
