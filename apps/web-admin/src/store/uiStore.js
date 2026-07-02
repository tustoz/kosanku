import { create } from 'zustand';

const useUiStore = create((set) => ({
  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  globalLoading: false,
  setGlobalLoading: (val) => set({ globalLoading: val }),

  confirmDialog: null,
  openConfirm: (dialog) => set({ confirmDialog: dialog }),
  closeConfirm: () => set({ confirmDialog: null }),
}));

export default useUiStore;
