import { useTranslation } from 'react-i18next';
import { EntityListSkeleton } from '@/components/common/EntityList';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

/** Title, progress and team of a project that is loading. */
export function ProjectDetailSkeleton() {
  const { t } = useTranslation();

  return (
    <LoadingSkeleton className="space-y-4" label={t('project.detail.loading')}>
      <div className="pb-2">
        <Skeleton className="h-9 w-2/3 max-w-md md:h-12" />
        <Skeleton className="mt-3 h-5 w-full max-w-lg" />
        <div className="mt-4 flex gap-1.5">
          <Skeleton className="h-5.5 w-32 rounded-full" />
          <Skeleton className="h-5.5 w-32 rounded-full" />
        </div>
        <Skeleton className="mt-4 h-2.5 w-full rounded-full" />
      </div>

      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent>
          <EntityListSkeleton hasMeta hasProgress />
        </CardContent>
      </Card>
    </LoadingSkeleton>
  );
}
