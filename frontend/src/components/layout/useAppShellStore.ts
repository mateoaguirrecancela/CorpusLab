import { useLayoutEffect } from 'react';
import { create } from 'zustand';

type AppShellState = {
  isMobileNavigationHidden: boolean;
  isSidebarCollapsed: boolean;
  /** Set by the page that has changes to save. Returns whether the user can log out. */
  saveBeforeLogout: (() => Promise<boolean>) | null;
  setMobileNavigationHidden: (isHidden: boolean) => void;
  toggleSidebar: () => void;
};

const SIDEBAR_STORAGE_KEY = 'corpuslab.sidebarCollapsed';

/** Last choice of the user in this browser. Unfolded by default. */
function wasSidebarCollapsed(): boolean {
  return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
}

export const useAppShellStore = create<AppShellState>((set) => ({
  isMobileNavigationHidden: false,
  isSidebarCollapsed: wasSidebarCollapsed(),
  saveBeforeLogout: null,
  setMobileNavigationHidden: (isHidden) => set({ isMobileNavigationHidden: isHidden }),
  toggleSidebar: () =>
    set((state) => {
      const isSidebarCollapsed = !state.isSidebarCollapsed;
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(isSidebarCollapsed));
      return { isSidebarCollapsed };
    }),
}));

/** Hides the mobile bottom bar on screens that need that space for their own actions. */
export function useHideMobileNavigation(isHidden = true) {
  const setMobileNavigationHidden = useAppShellStore((state) => state.setMobileNavigationHidden);

  useLayoutEffect(() => {
    setMobileNavigationHidden(isHidden);
    return () => setMobileNavigationHidden(false);
  }, [isHidden, setMobileNavigationHidden]);
}

/**
 * Folds the side menu on screens that need its space. It is not saved as a choice of the user,
 * so that afterwards the menu goes back to the last one.
 */
export function useCollapsedSidebar() {
  useLayoutEffect(() => {
    useAppShellStore.setState({ isSidebarCollapsed: true });
    return () => useAppShellStore.setState({ isSidebarCollapsed: wasSidebarCollapsed() });
  }, []);
}
