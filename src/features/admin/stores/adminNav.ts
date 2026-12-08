import { create } from 'zustand';

/** Whether the admin section list is expanded on phones and tablets (the sidebar is always open from 1024px). */
interface AdminNavState {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
}

export const useAdminNav = create<AdminNavState>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
  toggle: () => set((s) => ({ open: !s.open })),
}));
