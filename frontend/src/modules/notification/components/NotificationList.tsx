import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { cn } from '@/shared/utils/cn';
import { type NotificationItem } from '@/modules/notification/types/notification';
import {
  formatNotificationDate,
  getNotificationDescription,
  getNotificationTitle,
} from '@/modules/notification/utils/notificationDisplay';
import { type NotificationListStatus } from '@/modules/notification/utils/notificationMenu';

type NotificationListProps = Readonly<{
  locale: string;
  notifications: NotificationItem[];
  status: NotificationListStatus;
  onNotificationClick: (notification: NotificationItem) => void;
}>;

type NotificationListItemProps = Readonly<{
  locale: string;
  notification: NotificationItem;
  onClick: (notification: NotificationItem) => void;
}>;

function NotificationLoadingState() {
  const { t } = useTranslation();

  return <EmptyState status="loading">{t('notification.loading')}</EmptyState>;
}

function NotificationEmptyState() {
  const { t } = useTranslation();

  return <EmptyState>{t('notification.empty')}</EmptyState>;
}

function NotificationListItem({ locale, notification, onClick }: NotificationListItemProps) {
  const { t } = useTranslation();

  return (
    <button
      className={cn(
        'block w-full rounded-lg border px-3 py-2 text-left transition-colors hover:bg-accent',
        notification.read ? 'border-transparent' : 'border-primary/30 bg-accent/50',
      )}
      onClick={() => onClick(notification)}
      type="button"
    >
      <p className="text-sm font-semibold text-foreground">
        {getNotificationTitle(notification, t)}
      </p>
      <p className="mt-0.5 text-sm text-muted-foreground">
        {getNotificationDescription(notification, t)}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        {formatNotificationDate(notification.createdAt, locale)}
      </p>
    </button>
  );
}

export function NotificationList({
  locale,
  notifications,
  status,
  onNotificationClick,
}: NotificationListProps) {
  if (status === 'loading') {
    return <NotificationLoadingState />;
  }

  if (status === 'empty') {
    return <NotificationEmptyState />;
  }

  if (status === 'error') {
    return null;
  }

  return (
    <div className="space-y-1">
      {notifications.map((notification) => (
        <NotificationListItem
          key={notification.id}
          locale={locale}
          notification={notification}
          onClick={onNotificationClick}
        />
      ))}
    </div>
  );
}
