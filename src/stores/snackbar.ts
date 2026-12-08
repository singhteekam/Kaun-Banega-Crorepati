import { create } from 'zustand';

// Web equivalent of Get.snackbar(title, message, snackPosition: ...).
// The app shell renders the current snackbar; it is cleared after `duration` ms (Get's default is 3 s).
export type SnackPosition = 'TOP' | 'BOTTOM';

export interface Snackbar {
  id: number;
  title: string;
  message: string;
  snackPosition: SnackPosition;
}

interface SnackbarState {
  current: Snackbar | null;
  show: (title: string, message: string, options?: { snackPosition?: SnackPosition; duration?: number }) => void;
  dismiss: () => void;
}

let nextId = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

export const useSnackbar = create<SnackbarState>((set) => ({
  current: null,
  show: (title, message, options = {}) => {
    const snack: Snackbar = { id: ++nextId, title, message, snackPosition: options.snackPosition ?? 'TOP' };
    clearTimeout(timer);
    set({ current: snack });
    timer = setTimeout(() => set((s) => (s.current?.id === snack.id ? { current: null } : s)), options.duration ?? 3000);
  },
  dismiss: () => {
    clearTimeout(timer);
    set({ current: null });
  },
}));

export const showSnackbar: SnackbarState['show'] = (...args) => useSnackbar.getState().show(...args);
