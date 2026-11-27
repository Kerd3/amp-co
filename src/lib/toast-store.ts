import { create } from "zustand";

export type ToastTone = "info" | "success" | "error";

export type Toast = { id: number; message: string; tone: ToastTone };

type ToastState = {
  toasts: Toast[];
  showToast: (message: string, tone?: ToastTone) => number;
  dismissToast: (id: number) => void;
};

/** Info and success toasts close on their own after this long; errors stay until dismissed. */
export const TOAST_DURATION_MS = 5000;

const MAX_TOASTS = 3;

let nextId = 1;

export const useToastStore = create<ToastState>()((set) => ({
  toasts: [],
  showToast: (message, tone = "info") => {
    const id = nextId++;
    set((state) => ({ toasts: [...state.toasts, { id, message, tone }].slice(-MAX_TOASTS) }));
    return id;
  },
  dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

/** Shortcut for code outside React components. */
export const showToast = (message: string, tone?: ToastTone) =>
  useToastStore.getState().showToast(message, tone);
