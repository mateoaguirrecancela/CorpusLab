import { useTranslation } from 'react-i18next';
import { EntityListSkeleton } from '@/components/common/EntityList';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

/** Title, projects and researchers of a group that is loading. */
export function ResearchGroupDetailSkeleton() {
  const { t } = useTranslation();

  return (
    <LoadingSkeleton className="space-y-4" label={t('researchGroup.detail.loading')}>
      <div>
        <Skeleton className="h-9 w-2/3 max-w-md md:h-12" />
        <Skeleton className="mt-3 h-5 w-full max-w-lg" />
      </div>

      <Card>
        <CardContent>
          <div className="mb-3 flex h-9 items-center">
            <Skeleton className="h-6 w-32" />
          </div>
          <EntityListSkeleton hasProgress />
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <div className="mb-3 flex h-9 items-center">
            <Skeleton className="h-6 w-32" />
          </div>
          <EntityListSkeleton hasMeta />
        </CardContent>
      </Card>
    </LoadingSkeleton>
  );
}
