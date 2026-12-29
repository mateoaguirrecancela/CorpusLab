import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck2,
  ClipboardList,
  FolderKanban,
  type LucideIcon,
} from 'lucide-react';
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

const KPI_METADATA: Record<DashboardMetricKind, DashboardKpiMetadata> = {
  'active-projects': {
    Icon: FolderKanban,
    iconClassName: 'bg-primary/10 text-link',
    titleKey: 'home.dashboard.kpis.activeProjects.title',
  },
  'annotations-today': {
    Icon: CalendarCheck2,
    iconClassName: 'bg-success/10 text-success',
    titleKey: 'home.dashboard.kpis.annotationsToday.title',
  },
  'pending-annotations': {
    Icon: ClipboardList,
    iconClassName: 'bg-warning/10 text-warning',
    titleKey: 'home.dashboard.kpis.pendingAnnotations.title',
  },
  'open-alerts': {
    Icon: AlertTriangle,
    iconClassName: 'bg-destructive/10 text-destructive',
    titleKey: 'home.dashboard.kpis.openAlerts.title',
  },
};

const KPI_GRID_CLASS_NAME = 'grid gap-4 sm:grid-cols-2 xl:grid-cols-4';

function formatMetricValue(value: number, locale: string): string {
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value);
}

function TrendDirectionIcon({
  className,
  trend,
}: Readonly<{ className: string; trend: DashboardMetricTrend }>) {
  if (trend.direction === 'up') {
    return <ArrowUpRight className={className} />;
  }

  if (trend.direction === 'down') {
    return <ArrowDownRight className={className} />;
  }

  return <ArrowRight className={className} />;
}

function getTrendClassName(metricKind: DashboardMetricKind, trend: DashboardMetricTrend): string {
  if (trend.direction === 'neutral') {
    return 'text-muted-foreground';
  }

  if (metricKind === 'open-alerts') {
    return 'text-destructive';
  }

  return 'text-success';
}

function DashboardKpiTrend({
  metricKind,
  trend,
}: Readonly<{ metricKind: DashboardMetricKind; trend: DashboardMetricTrend }>) {
  const { i18n } = useTranslation();

  return (
    <p
      className={cn(
        'mt-3 inline-flex min-w-0 items-center gap-1 text-xs font-semibold',
        getTrendClassName(metricKind, trend),
      )}
    >
      <TrendDirectionIcon className="size-3.5 shrink-0" trend={trend} />
      <span className="truncate">
        {formatMetricValue(trend.value, i18n.resolvedLanguage ?? i18n.language)} {trend.label}
      </span>
    </p>
  );
}

function DashboardKpiCard({ metric }: Readonly<{ metric: DashboardMetric }>) {
  const { i18n, t } = useTranslation();
  const metadata = KPI_METADATA[metric.kind];
  const Icon = metadata.Icon;

  return (
    <Card size="sm">
      <CardContent>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-label">{t(metadata.titleKey)}</p>
            <p className="mt-1 text-3xl font-black text-primary tabular-nums">
              {formatMetricValue(metric.value, i18n.resolvedLanguage ?? i18n.language)}
            </p>
          </div>

          <span
            className={cn(
              'inline-flex size-10 shrink-0 items-center justify-center rounded-lg',
              metadata.iconClassName,
            )}
          >
            <Icon className="size-5" />
          </span>
        </div>

        <p className="mt-3 truncate text-sm text-muted-foreground">{metric.supportingText}</p>
        {metric.trend ? <DashboardKpiTrend metricKind={metric.kind} trend={metric.trend} /> : null}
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
                <Skeleton className="mt-2 h-8 w-12" />
              </div>
              <Skeleton className="size-10" />
            </div>
            <Skeleton className="mt-3 h-5 w-40" />
            <Skeleton className="mt-3 h-5 w-24" />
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
    return <EmptyState status="error">{errorMessage}</EmptyState>;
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
