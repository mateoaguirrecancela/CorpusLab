import { Bell } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { NotificationList } from '@/modules/notification/components/NotificationList';
import { useNotificationMenu } from '@/modules/notification/hooks/useNotificationMenu';

type NotificationUnreadIndicatorProps = Readonly<{
  unreadCount: number;
}>;

function NotificationUnreadIndicator({ unreadCount }: NotificationUnreadIndicatorProps) {
  if (unreadCount <= 0) {
    return null;
  }

  return (
    <span aria-hidden className="absolute right-1 top-1 size-1.5 rounded-full bg-foreground" />
  );
}

export function NotificationMenu() {
  const {
    canMarkAllAsRead,
    listStatus,
    locale,
    markAllNotificationsAsRead,
    markNotificationAsRead,
    notifications,
    unreadCount,
  } = useNotificationMenu();
  const { t } = useTranslation();

  return (
    <Popover>
      <PopoverTrigger
        aria-label={t('notification.aria.openMenu')}
        render={<Button className="relative" size="icon" variant="ghost" />}
      >
        <Bell className="size-5" />
        <NotificationUnreadIndicator unreadCount={unreadCount} />
      </PopoverTrigger>

      <PopoverContent align="end" className="w-90">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">{t('notification.title')}</h3>
          <Button
            disabled={!canMarkAllAsRead}
            onClick={markAllNotificationsAsRead}
            size="sm"
            type="button"
            variant="ghost"
          >
            {t('notification.markAllRead')}
          </Button>
        </div>

        <div className="max-h-90 overflow-y-auto">
          <NotificationList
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
