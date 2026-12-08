import type { CSSProperties, ReactNode } from 'react';
import { create } from 'zustand';

// Web equivalent of Get.defaultDialog(...) / Get.back().
// The app shell renders the current dialog with <DefaultDialog />.
export interface DefaultDialogOptions {
  title?: string;
  titleStyle?: CSSProperties;
  content?: ReactNode;
  middleText?: string;
  onCancel?: () => void;
  textCancel?: string;
  onConfirm?: () => void;
  textConfirm?: string;
  buttonColor?: string;
  confirmTextColor?: string;
  actions?: ReactNode[];
  barrierDismissible?: boolean;
}

export interface OpenDialog extends DefaultDialogOptions {
  id: number;
  resolve: () => void;
}

interface DialogState {
  current: OpenDialog | null;
  show: (options: DefaultDialogOptions) => Promise<void>;
  back: () => void;
}

let nextId = 0;

export const useDialog = create<DialogState>((set, get) => ({
  current: null,
  show: (options) => {
    get().current?.resolve();
    return new Promise<void>((resolve) => {
      set({ current: { ...options, id: ++nextId, resolve } });
    });
  },
  back: () => {
    const current = get().current;
    if (!current) return;
    set({ current: null });
    current.resolve();
  },
}));

export const defaultDialog = (options: DefaultDialogOptions) => useDialog.getState().show(options);
export const back = () => useDialog.getState().back();
