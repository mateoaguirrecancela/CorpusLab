import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/** Loads the store again, as when the page is reloaded. */
async function reload() {
  vi.resetModules();
  return import('@/components/layout/useAppShellStore');
}

describe('useAppShellStore', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('remembers the side menu when the page is reloaded', async () => {
    const { useAppShellStore } = await reload();
    expect(useAppShellStore.getState().isSidebarCollapsed).toBe(false);
    useAppShellStore.getState().toggleSidebar();

    const reloaded = await reload();
    expect(reloaded.useAppShellStore.getState().isSidebarCollapsed).toBe(true);
  });

  it('does not take the automatic fold as a choice of the user', async () => {
    const { useAppShellStore, useCollapsedSidebar } = await reload();
    const { unmount } = renderHook(() => useCollapsedSidebar());
    expect(useAppShellStore.getState().isSidebarCollapsed).toBe(true);

    const reloaded = await reload();
    expect(reloaded.useAppShellStore.getState().isSidebarCollapsed).toBe(false);

    act(() => unmount());
    expect(useAppShellStore.getState().isSidebarCollapsed).toBe(false);
  });

  it('keeps what the user chooses while it is folded automatically', async () => {
    localStorage.setItem('corpuslab.sidebarCollapsed', 'true');
    const { useAppShellStore, useCollapsedSidebar } = await reload();
    const { unmount } = renderHook(() => useCollapsedSidebar());
    act(() => useAppShellStore.getState().toggleSidebar());

    act(() => unmount());
    expect(useAppShellStore.getState().isSidebarCollapsed).toBe(false);
  });
});
