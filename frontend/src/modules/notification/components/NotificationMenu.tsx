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

  return <span aria-hidden className="absolute right-1 top-1 size-1.5 rounded-full bg-primary" />;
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
        render={<Button className="relative" size="icon-lg" variant="ghost" />}
      >
        <Bell className="size-5" />
        <NotificationUnreadIndicator unreadCount={unreadCount} />
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-90 rounded-xl border border-border bg-surface-base p-0"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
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

        <div className="max-h-90 overflow-y-auto p-2">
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
