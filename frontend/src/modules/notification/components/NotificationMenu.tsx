import { Bell } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import {
  SIDEBAR_ITEM_CLASS_NAME,
  SIDEBAR_LABEL_CLASS_NAME,
} from '@/components/layout/navigationStyles';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { NotificationList } from '@/modules/notification/components/NotificationList';
import { cn } from '@/shared/utils/cn';
import { useNotificationMenu } from '@/modules/notification/hooks/useNotificationMenu';
import { useNotificationEvents } from '@/modules/notification/hooks/useNotificationQueries';

type NotificationMenuProps = Readonly<{
  isCollapsed: boolean;
}>;

type NotificationUnreadIndicatorProps = Readonly<{
  isCollapsed: boolean;
  unreadCount: number;
}>;

function NotificationUnreadIndicator({
  isCollapsed,
  unreadCount,
}: NotificationUnreadIndicatorProps) {
  if (unreadCount <= 0) {
    return null;
  }

  return (
    <span
      className={cn(
        'min-w-4.5 rounded-full bg-primary px-1.25 text-center text-xs leading-4.5 font-semibold text-primary-foreground max-md:absolute max-md:top-1 max-md:right-0.5 md:ml-auto',
        isCollapsed && 'md:absolute md:top-0 md:left-6',
      )}
    >
      {unreadCount}
    </span>
  );
}

export function NotificationMenu({ isCollapsed }: NotificationMenuProps) {
  const {
    canMarkAllAsRead,
    errorMessage,
    listStatus,
    locale,
    markAllNotificationsAsRead,
    markNotificationAsRead,
    notifications,
    unreadCount,
  } = useNotificationMenu();
  useNotificationEvents();
  const { t } = useTranslation();
  const triggerLabel =
    unreadCount > 0
      ? t('notification.aria.openMenuUnread', { unread: unreadCount })
      : t('notification.aria.openMenu');

  return (
    <Popover>
      <PopoverTrigger
        aria-label={triggerLabel}
        className={cn(
          SIDEBAR_ITEM_CLASS_NAME,
          'max-md:size-11 max-md:justify-center max-md:rounded-full max-md:p-0 max-md:[&_svg]:size-5.5',
        )}
        title={isCollapsed ? t('notification.title') : undefined}
      >
        <Bell aria-hidden />
        <span
          className={cn(SIDEBAR_LABEL_CLASS_NAME, 'max-md:sr-only', isCollapsed && 'md:opacity-0')}
        >
          {t('notification.title')}
        </span>
        <NotificationUnreadIndicator isCollapsed={isCollapsed} unreadCount={unreadCount} />
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="p-4 max-md:p-5 md:w-96"
        isSheetOnMobile
        side="right"
        sideOffset={16}
      >
        <div className="flex min-h-8 items-center justify-between">
          <h2 className="text-heading">{t('notification.title')}</h2>
          {unreadCount > 0 && (
            <Button
              disabled={!canMarkAllAsRead}
              onClick={markAllNotificationsAsRead}
              size="sm"
              type="button"
              variant="ghost"
            >
              {t('notification.markAllRead')}
            </Button>
          )}
        </div>

        <div className="-mx-2 max-h-[min(28rem,65dvh)] overflow-y-auto px-2">
          <NotificationList
            errorMessage={errorMessage}
            locale={locale}
            notifications={notifications}
            status={listStatus}
            onNotificationClick={markNotificationAsRead}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
