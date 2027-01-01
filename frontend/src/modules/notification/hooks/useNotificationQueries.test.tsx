import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import { type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  useNotificationEvents,
  useNotificationsQuery,
} from '@/modules/notification/hooks/useNotificationQueries';
import { notificationQueryKeys } from '@/modules/notification/queryKeys';
import { subscribeToNotificationEvents } from '@/modules/notification/services/notificationService';

const unsubscribe = vi.hoisted(() => vi.fn());

vi.mock('@/modules/notification/services/notificationService', () => ({
  getMyNotifications: vi.fn().mockResolvedValue({ items: [], unreadCount: 0 }),
  subscribeToNotificationEvents: vi.fn(() => unsubscribe),
}));

function setup() {
  const queryClient = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return { queryClient, wrapper };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useNotificationsQuery', () => {
  it('does not open a connection of its own', () => {
    renderHook(() => useNotificationsQuery(), { wrapper: setup().wrapper });

    expect(subscribeToNotificationEvents).not.toHaveBeenCalled();
  });
});

describe('useNotificationEvents', () => {
  it('marks the notifications as outdated on each change, and closes when it is unmounted', () => {
    const { queryClient, wrapper } = setup();
    const queryKey = notificationQueryKeys.list(10);
    queryClient.setQueryData(queryKey, {});
    const { unmount } = renderHook(() => useNotificationEvents(), { wrapper });

    vi.mocked(subscribeToNotificationEvents).mock.calls[0][0]();
    expect(queryClient.getQueryState(queryKey)?.isInvalidated).toBe(true);

    unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });
});
