import { Folder, List, Pencil, TriangleAlert, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/shared/utils/cn';
import {
  type DashboardMetric,
  type DashboardMetricKind,
  type DashboardMetricTrend,
} from '@/modules/dashboard/types/dashboard';

type DashboardKPIsProps = Readonly<{
  errorMessage: string;
  isLoading: boolean;
  metrics: DashboardMetric[];
}>;

type DashboardKpiMetadata = Readonly<{
  Icon: LucideIcon;
  iconClassName: string;
  titleKey: string;
}>;

const KPI_ICON_CLASS_NAME = 'bg-secondary text-secondary-foreground';

const KPI_METADATA: Record<DashboardMetricKind, DashboardKpiMetadata> = {
  'active-projects': {
    Icon: Folder,
    iconClassName: KPI_ICON_CLASS_NAME,
    titleKey: 'home.dashboard.kpis.activeProjects.title',
  },
  'annotations-today': {
    Icon: Pencil,
    iconClassName: KPI_ICON_CLASS_NAME,
    titleKey: 'home.dashboard.kpis.annotationsToday.title',
  },
  'pending-annotations': {
    Icon: List,
    iconClassName: KPI_ICON_CLASS_NAME,
    titleKey: 'home.dashboard.kpis.pendingAnnotations.title',
  },
  'open-alerts': {
    Icon: TriangleAlert,
    iconClassName: 'bg-warning/10 text-warning',
    titleKey: 'home.dashboard.kpis.openAlerts.title',
  },
};

const KPI_GRID_CLASS_NAME = 'grid grid-cols-2 gap-3 lg:grid-cols-4';

function formatMetricValue(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value);
}

function getTrendClassName(metricKind: DashboardMetricKind, trend: DashboardMetricTrend): string {
  if (trend.direction === 'neutral') {
    return '';
  }

  if (metricKind === 'open-alerts') {
    return 'font-medium text-warning';
  }

  return 'font-medium text-success';
}

function DashboardKpiCard({ metric }: Readonly<{ metric: DashboardMetric }>) {
  const { i18n, t } = useTranslation();
  const locale = i18n.resolvedLanguage ?? i18n.language;
  const { Icon, iconClassName, titleKey } = KPI_METADATA[metric.kind];

  return (
    <Card size="sm">
      <CardContent>
        <div className="flex items-start justify-between gap-2">
          <p className="text-label leading-snug">{t(titleKey)}</p>
          <span
            className={cn('grid size-8 shrink-0 place-items-center rounded-full', iconClassName)}
          >
            <Icon aria-hidden className="size-4" />
          </span>
        </div>

        <p className="text-title tabular-nums">{formatMetricValue(metric.value, locale)}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {metric.trend ? (
            <>
              <span className={getTrendClassName(metric.kind, metric.trend)}>
                {formatMetricValue(metric.trend.value, locale)}
              </span>{' '}
              {metric.trend.label}
            </>
          ) : (
            metric.supportingText
          )}
        </p>
      </CardContent>
    </Card>
  );
}

/** Same grid and height as the loaded cards, so the page does not move when they arrive. */
function DashboardKPIsSkeleton() {
  const { t } = useTranslation();

  return (
    <div className={KPI_GRID_CLASS_NAME} role="status">
      <span className="sr-only">{t('home.dashboard.loading.metrics')}</span>
      {Object.keys(KPI_METADATA).map((metricKind) => (
        <Card aria-hidden key={metricKind} size="sm">
          <CardContent>
            <div className="flex items-start justify-between gap-3">
              <div>
                <Skeleton className="h-4 w-28" />
                <Skeleton className="mt-2 h-7 w-12" />
              </div>
              <Skeleton className="size-8 rounded-full" />
            </div>
            <Skeleton className="mt-2 h-4 w-28" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function DashboardKPIs({ errorMessage, isLoading, metrics }: DashboardKPIsProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return <DashboardKPIsSkeleton />;
  }

  if (errorMessage.length > 0) {
    return (
      <Card>
        <CardContent>
          <EmptyState status="error">{errorMessage}</EmptyState>
        </CardContent>
      </Card>
    );
  }

  if (metrics.length === 0) {
    return <EmptyState>{t('home.dashboard.empty.metrics')}</EmptyState>;
  }

  return (
    <section className={KPI_GRID_CLASS_NAME}>
      {metrics.map((metric) => (
        <DashboardKpiCard key={metric.kind} metric={metric} />
      ))}
    </section>
  );
}
