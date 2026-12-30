import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useLoadErrorMessage } from '@/shared/hooks/useLoadErrorMessage';
import { getResolvedLanguage } from '@/app/config/i18n';
import {
  useMarkAllNotificationsAsReadMutation,
  useMarkNotificationAsReadMutation,
  useNotificationsQuery,
} from '@/modules/notification/hooks/useNotificationQueries';
import {
  getMarkAllNotificationsReadErrorMessage,
  getMarkNotificationReadErrorMessage,
  getNotificationsErrorMessage,
} from '@/modules/notification/services/notificationService';
import { type NotificationItem } from '@/modules/notification/types/notification';
import {
  canMarkAllNotificationsAsRead,
  canMarkNotificationAsRead,
  getNotificationListStatus,
  getNotifications,
  getUnreadCount,
} from '@/modules/notification/utils/notificationMenu';

const NOTIFICATIONS_LIMIT = 10;

export function useNotificationMenu() {
  const { i18n } = useTranslation();
  const notificationsQuery = useNotificationsQuery(NOTIFICATIONS_LIMIT);
  const markNotificationAsReadMutation = useMarkNotificationAsReadMutation();
  const markAllNotificationsAsReadMutation = useMarkAllNotificationsAsReadMutation();
  const notifications = getNotifications(notificationsQuery.data);
  const unreadCount = getUnreadCount(notificationsQuery.data);
  const errorMessage = useLoadErrorMessage(
    notificationsQuery,
    getNotificationsErrorMessage,
    'notifications-load-error',
  );
  const listStatus = getNotificationListStatus({
    isError: errorMessage.length > 0,
    isLoading: notificationsQuery.isLoading,
    notifications,
  });
  const canMarkAllAsRead = canMarkAllNotificationsAsRead(
    unreadCount,
    markAllNotificationsAsReadMutation.isPending,
  );

  const markNotificationAsRead = (notification: NotificationItem) => {
    if (!canMarkNotificationAsRead(notification.read, markNotificationAsReadMutation.isPending)) {
      return;
    }

    markNotificationAsReadMutation.mutate(notification.id, {
      onError: (error) => {
        toast.error(getMarkNotificationReadErrorMessage(error));
      },
    });
  };

  const markAllNotificationsAsRead = () => {
    if (!canMarkAllAsRead) {
      return;
    }

    markAllNotificationsAsReadMutation.mutate(undefined, {
      onError: (error) => {
        toast.error(getMarkAllNotificationsReadErrorMessage(error));
      },
    });
  };

  return {
    canMarkAllAsRead,
    errorMessage,
    listStatus,
    locale: getResolvedLanguage(i18n),
    markAllNotificationsAsRead,
    markNotificationAsRead,
    notifications,
    unreadCount,
  };
}
