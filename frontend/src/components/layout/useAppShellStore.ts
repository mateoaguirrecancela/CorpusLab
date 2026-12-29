import { useLayoutEffect } from 'react';
import { create } from 'zustand';

type AppShellState = {
  isMobileNavigationHidden: boolean;
  isSidebarCollapsed: boolean;
  setMobileNavigationHidden: (isHidden: boolean) => void;
  toggleSidebar: () => void;
};

export const useAppShellStore = create<AppShellState>((set) => ({
  isMobileNavigationHidden: false,
  isSidebarCollapsed: false,
  setMobileNavigationHidden: (isHidden) => set({ isMobileNavigationHidden: isHidden }),
  toggleSidebar: () =>
    set((state) => ({
      isSidebarCollapsed: !state.isSidebarCollapsed,
    })),
}));

/** Hides the mobile bottom bar on screens that need that space for their own actions. */
export function useHideMobileNavigation(isHidden = true) {
  const setMobileNavigationHidden = useAppShellStore((state) => state.setMobileNavigationHidden);

  useLayoutEffect(() => {
    setMobileNavigationHidden(isHidden);
    return () => setMobileNavigationHidden(false);
  }, [isHidden, setMobileNavigationHidden]);
}

/** Folds the side menu on screens that need its space, and leaves it as it was afterwards. */
export function useCollapsedSidebar() {
  useLayoutEffect(() => {
    const { isSidebarCollapsed } = useAppShellStore.getState();
    useAppShellStore.setState({ isSidebarCollapsed: true });
    return () => useAppShellStore.setState({ isSidebarCollapsed });
  }, []);
}
