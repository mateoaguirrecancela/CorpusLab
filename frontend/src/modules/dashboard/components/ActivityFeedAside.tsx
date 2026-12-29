import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { NotificationList } from '@/modules/notification/components/NotificationList';
import { type NotificationItem } from '@/modules/notification/types/notification';
import { type NotificationListStatus } from '@/modules/notification/utils/notificationMenu';

type ActivityFeedAsideProps = Readonly<{
  listStatus: NotificationListStatus;
  locale: string;
  notifications: NotificationItem[];
  onNotificationClick: (notification: NotificationItem) => void;
}>;

export function ActivityFeedAside({
  listStatus,
  locale,
  notifications,
  onNotificationClick,
}: ActivityFeedAsideProps) {
  const { t } = useTranslation();

  return (
    <aside className="min-h-0 min-[1200px]:sticky min-[1200px]:top-24 min-[1200px]:h-full">
      <Card className="h-full">
        <CardHeader>
          <CardTitle>
            <h2>{t('home.dashboard.activity.title')}</h2>
          </CardTitle>
        </CardHeader>

        <CardContent className="min-h-0 flex-1 overflow-y-auto">
          <NotificationList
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
