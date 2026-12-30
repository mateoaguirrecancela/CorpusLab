import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppHeader } from '@/components/layout/AppHeader';
import { useAppShellStore } from '@/components/layout/useAppShellStore';
import { logout } from '@/modules/auth/services/authService';
import { renderWithRouter } from '@/test/testUtils';

const navigateMock = vi.hoisted(() => vi.fn());

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useNavigate: () => navigateMock,
}));
vi.mock('@/modules/auth/hooks/useProfileQuery', () => ({
  useProfileQuery: () => ({ data: { firstName: 'Jane', lastName: 'Doe' } }),
}));
vi.mock('@/modules/auth/services/authService', () => ({
  getLogoutErrorMessage: vi.fn(),
  logout: vi.fn(),
}));
vi.mock('@/modules/notification/components/NotificationMenu', () => ({
  NotificationMenu: () => null,
}));

function renderHeader() {
  renderWithRouter(
    <QueryClientProvider client={new QueryClient()}>
      <AppHeader isSidebarCollapsed={false} onToggleSidebar={vi.fn()} />
    </QueryClientProvider>,
  );
}

async function openMenuWithKeyboard(user: ReturnType<typeof userEvent.setup>) {
  screen.getByRole('button', { name: /Jane Doe/ }).focus();
  await user.keyboard('{Enter}');
  await waitFor(() =>
    expect(screen.getByRole('menuitem', { name: 'common.actions.viewProfile' })).toHaveFocus(),
  );
}

describe('AppHeader user menu', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('links to the profile', async () => {
    const user = userEvent.setup();
    renderHeader();
    await openMenuWithKeyboard(user);

    expect(screen.getByRole('menuitem', { name: 'common.actions.viewProfile' })).toHaveAttribute(
      'href',
      '/home/profile',
    );
  });

  it('logs out with the keyboard and keeps the menu open while it is pending', async () => {
    const user = userEvent.setup();
    let finishLogout = () => {};
    vi.mocked(logout).mockReturnValue(
      new Promise((resolve) => {
        finishLogout = () => resolve({ message: '' });
      }),
    );
    renderHeader();
    await openMenuWithKeyboard(user);

    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');

    expect(
      await screen.findByRole('menuitem', { name: 'common.actions.loggingOut' }),
    ).toHaveAttribute('aria-disabled', 'true');

    finishLogout();
    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith('/auth/login', { replace: true }),
    );
    expect(logout).toHaveBeenCalledTimes(1);
  });

  it('does not log out while the page has changes that cannot be saved', async () => {
    const user = userEvent.setup();
    const saveBeforeLogout = vi.fn().mockResolvedValue(false);
    useAppShellStore.setState({ saveBeforeLogout });
    renderHeader();
    await openMenuWithKeyboard(user);

    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');

    await waitFor(() => expect(saveBeforeLogout).toHaveBeenCalledTimes(1));
    expect(
      await screen.findByRole('menuitem', { name: 'common.actions.logout' }),
    ).not.toHaveAttribute('aria-disabled', 'true');
    expect(logout).not.toHaveBeenCalled();
    expect(navigateMock).not.toHaveBeenCalled();
    useAppShellStore.setState({ saveBeforeLogout: null });
  });
});
