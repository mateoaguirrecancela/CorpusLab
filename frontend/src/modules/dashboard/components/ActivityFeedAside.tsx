import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { NotificationList } from '@/modules/notification/components/NotificationList';
import { type NotificationItem } from '@/modules/notification/types/notification';
import { type NotificationListStatus } from '@/modules/notification/utils/notificationMenu';

type ActivityFeedAsideProps = Readonly<{
  canMarkAllAsRead: boolean;
  errorMessage: string;
  listStatus: NotificationListStatus;
  locale: string;
  notifications: NotificationItem[];
  unreadCount: number;
  onMarkAllAsRead: () => void;
  onNotificationClick: (notification: NotificationItem) => void;
}>;

export function ActivityFeedAside({
  canMarkAllAsRead,
  errorMessage,
  listStatus,
  locale,
  notifications,
  unreadCount,
  onMarkAllAsRead,
  onNotificationClick,
}: ActivityFeedAsideProps) {
  const { t } = useTranslation();

  return (
    <aside className="min-h-0 xl:sticky xl:top-24 xl:h-full">
      <Card className="h-full">
        <CardHeader className="min-h-8 content-center">
          <CardTitle>
            <h2>{t('home.dashboard.activity.title')}</h2>
          </CardTitle>
          {unreadCount > 0 && (
            <CardAction>
              <Button
                disabled={!canMarkAllAsRead}
                onClick={onMarkAllAsRead}
                size="sm"
                type="button"
                variant="ghost"
              >
                {t('notification.markAllRead')}
              </Button>
            </CardAction>
          )}
        </CardHeader>

        <CardContent className="min-h-0 flex-1 overflow-y-auto">
          <NotificationList
            errorMessage={errorMessage}
            locale={locale}
            notifications={notifications}
            status={listStatus}
            onNotificationClick={onNotificationClick}
          />
        </CardContent>
      </Card>
    </aside>
  );
}
