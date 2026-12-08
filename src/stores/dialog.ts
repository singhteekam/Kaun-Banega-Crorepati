import type { ReactNode } from 'react';
import { create } from 'zustand';

// Web equivalent of Get.defaultDialog(...) / Get.back(). The app root renders it with <DefaultDialog />.
export interface DefaultDialogOptions {
  title: string;
  icon?: ReactNode;
  content?: ReactNode;
  middleText?: string;
  size?: 'sm' | 'md' | 'lg';
  onCancel?: () => void;
  textCancel?: string;
  onConfirm?: () => void;
  textConfirm?: string;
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
