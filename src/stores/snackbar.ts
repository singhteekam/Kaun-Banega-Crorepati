import { create } from 'zustand';

// Toasts (the web version of Get.snackbar). <Toaster /> in the app root renders them.
export type ToastVariant = 'default' | 'success' | 'error';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface Snackbar {
  id: number;
  title: string;
  message: string;
  variant: ToastVariant;
  action?: ToastAction;
}

export interface SnackbarOptions {
  variant?: ToastVariant;
  action?: ToastAction;
  /** Milliseconds before the toast hides itself. Errors with an action stay longer. */
  duration?: number;
}

interface SnackbarState {
  toasts: Snackbar[];
  show: (title: string, message: string, options?: SnackbarOptions) => number;
  dismiss: (id: number) => void;
}

const MAX_TOASTS = 3;
let nextId = 0;

export const useSnackbar = create<SnackbarState>((set, get) => ({
  toasts: [],
  show: (title, message, options = {}) => {
    const toast: Snackbar = {
      id: ++nextId,
      title,
      message,
      variant: options.variant ?? 'default',
      action: options.action,
    };
    set((s) => ({ toasts: [...s.toasts.filter((t) => t.title !== title), toast].slice(-MAX_TOASTS) }));
    const duration = options.duration ?? (options.action ? 8000 : 3500);
    setTimeout(() => get().dismiss(toast.id), duration);
    return toast.id;
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const showSnackbar = (title: string, message: string, options?: SnackbarOptions) =>
  useSnackbar.getState().show(title, message, options);

/** Error toast with an optional Retry action. */
export const showErrorToast = (title: string, message: string, retry?: () => void) =>
  showSnackbar(title, message, {
    variant: 'error',
    action: retry ? { label: 'Retry', onClick: retry } : undefined,
  });

/** Turns any thrown value into a sentence a player can act on. */
export function describeError(error: unknown): string {
  const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';
  if (code.endsWith('permission-denied')) return 'You do not have permission to do that.';
  if (code.endsWith('unavailable') || (typeof navigator !== 'undefined' && navigator.onLine === false))
    return 'You seem to be offline. Check your connection and try again.';
  if (code.endsWith('not-found')) return 'That item no longer exists.';
  if (error instanceof Error && error.message) return error.message;
  return 'Something went wrong. Please try again.';
}
