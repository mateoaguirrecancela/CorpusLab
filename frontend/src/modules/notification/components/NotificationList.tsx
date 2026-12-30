import { Check, Folder, TriangleAlert, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/shared/utils/cn';
import { type NotificationItem } from '@/modules/notification/types/notification';
import {
  formatNotificationDate,
  getNotificationDescription,
  getNotificationTitle,
} from '@/modules/notification/utils/notificationDisplay';
import { type NotificationListStatus } from '@/modules/notification/utils/notificationMenu';

type NotificationListProps = Readonly<{
  errorMessage: string;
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

function NotificationIcon({ type }: Readonly<{ type: NotificationItem['type'] }>) {
  if (type === 'ANNOTATION_WARNING_MARKED') {
    return <TriangleAlert aria-hidden />;
  }

  if (type.startsWith('RESEARCH_GROUP')) {
    return <Users aria-hidden />;
  }

  if (type.startsWith('ANNOTATION') || type === 'PROJECT_ANNOTATION_COMPLETED') {
    return <Check aria-hidden />;
  }

  return <Folder aria-hidden />;
}

const SKELETON_ITEMS = ['first', 'second', 'third', 'fourth'];

function NotificationLoadingState() {
  const { t } = useTranslation();

  return (
    <LoadingSkeleton className="-mx-2 flex flex-col gap-1" label={t('notification.loading')}>
      {SKELETON_ITEMS.map((item) => (
        <div className="flex gap-2.5 p-2 pr-7" key={item}>
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="flex-1">
            <Skeleton className="my-0.5 h-4 w-1/2" />
            <Skeleton className="mt-1.5 h-4 w-full" />
            <Skeleton className="mt-2 h-3 w-1/3" />
          </div>
        </div>
      ))}
    </LoadingSkeleton>
  );
}

function NotificationEmptyState() {
  const { t } = useTranslation();

  return <EmptyState>{t('notification.empty')}</EmptyState>;
}

function NotificationListItem({ locale, notification, onClick }: NotificationListItemProps) {
  const { t } = useTranslation();
  const isWarning = notification.type === 'ANNOTATION_WARNING_MARKED';

  return (
    <button
      className={cn(
        'relative flex w-full cursor-pointer gap-2.5 rounded-lg p-2 pr-7 text-left outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset',
      )}
      onClick={() => onClick(notification)}
      type="button"
    >
      <span
        className={cn(
          'grid size-8 shrink-0 place-items-center rounded-full [&_svg]:size-4',
          isWarning ? 'bg-warning/10 text-warning' : 'bg-accent text-muted-foreground',
        )}
      >
        <NotificationIcon type={notification.type} />
      </span>
      <span className="min-w-0 text-sm leading-snug text-muted-foreground">
        <span className="block text-sm font-semibold text-foreground">
          {getNotificationTitle(notification, t)}
        </span>
        <span className="mt-0.5 block wrap-anywhere">
          {getNotificationDescription(notification, t)}
        </span>
        <span className="mt-1 block text-xs">
          {formatNotificationDate(notification.createdAt, locale)}
        </span>
      </span>
      {!notification.read && (
        <span className="absolute top-3.5 right-2 size-2 rounded-full bg-link">
          <span className="sr-only">{t('notification.unread')}</span>
        </span>
      )}
    </button>
  );
}

export function NotificationList({
  errorMessage,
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
    return <EmptyState status="error">{errorMessage}</EmptyState>;
  }

  return (
    <div className="-mx-2 -mb-2 flex flex-col gap-1">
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
