import { api } from '@/app/config/axiosInstance';
import i18n, { getResolvedLanguage } from '@/app/config/i18n';
import { extractApiErrorMessage, extractLoadErrorMessage } from '@/shared/api/apiErrors';
import { getSessionToken } from '@/modules/auth/services/sessionService';
import {
  type NotificationItem,
  type NotificationListResponse,
} from '@/modules/notification/types/notification';
import {
  buildNotificationStreamHeaders,
  hasNotificationChangeEvent,
  splitNotificationStreamBuffer,
} from '@/modules/notification/utils/notificationStream';

const FIRST_RECONNECTION_DELAY_MS = 5_000;
const MAX_RECONNECTION_DELAY_MS = 60_000;

export async function getMyNotifications(limit = 10): Promise<NotificationListResponse> {
  const response = await api.get<NotificationListResponse>('/notifications', {
    params: { limit },
  });

  return response.data;
}

export async function markNotificationAsRead(notificationId: number): Promise<NotificationItem> {
  const response = await api.post<NotificationItem>(`/notifications/${notificationId}/read`);
  return response.data;
}

export async function markAllNotificationsAsRead(): Promise<void> {
  await api.post('/notifications/read-all');
}

/** Listens until it is cancelled: the server closes the stream from time to time. */
export function subscribeToNotificationEvents(onChange: () => void): () => void {
  const abortController = new AbortController();
  let reconnectionDelay = FIRST_RECONNECTION_DELAY_MS;
  let reconnectionTimeoutId: number | undefined;

  const connect = async (isReconnection: boolean) => {
    try {
      const response = await fetch('/api/notifications/stream', {
        headers: buildNotificationStreamHeaders(getSessionToken(), getResolvedLanguage(i18n)),
        signal: abortController.signal,
      });

      // The session is no longer valid, so trying again would not help.
      if (response.status === 401 || response.status === 403) {
        return;
      }

      if (response.ok && response.body) {
        reconnectionDelay = FIRST_RECONNECTION_DELAY_MS;
        if (isReconnection) {
          // Something may have arrived while there was no connection.
          onChange();
        }

        await readNotificationEventStream(response.body, abortController.signal, onChange);
      }
    } catch {
      // Without network or server: it is tried again below.
    }

    if (abortController.signal.aborted) {
      return;
    }

    reconnectionTimeoutId = window.setTimeout(() => void connect(true), reconnectionDelay);
    reconnectionDelay = Math.min(reconnectionDelay * 2, MAX_RECONNECTION_DELAY_MS);
  };

  void connect(false);

  return () => {
    abortController.abort();
    window.clearTimeout(reconnectionTimeoutId);
  };
}

async function readNotificationEventStream(
  stream: ReadableStream<Uint8Array>,
  signal: AbortSignal,
  onChange: () => void,
): Promise<void> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (!signal.aborted) {
    const { done, value } = await reader.read();

    if (done) {
      return;
    }

    buffer += decoder.decode(value, { stream: true });
    const { events, remainingBuffer } = splitNotificationStreamBuffer(buffer);
    buffer = remainingBuffer;

    if (hasNotificationChangeEvent(events)) {
      onChange();
    }
  }
}

export function getNotificationsErrorMessage(error: unknown): string {
  return extractLoadErrorMessage(error, i18n.t('notification.errors.loadFailed'));
}

export function getMarkNotificationReadErrorMessage(error: unknown): string {
  return extractApiErrorMessage(error, i18n.t('notification.errors.markReadFailed'));
}

export function getMarkAllNotificationsReadErrorMessage(error: unknown): string {
  return extractApiErrorMessage(error, i18n.t('notification.errors.markAllReadFailed'));
}
