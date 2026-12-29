import { type ReactNode } from 'react';
import { AlertCircle, CircleDashed } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/shared/utils/cn';
import {
  type ProjectMetric,
  type ProjectMetricType,
  type ProjectType,
} from '@/modules/project/shared/types/project';
import {
  type ProjectMetricCoverage,
  type ProjectMetricDisplayItem,
  useProjectMetricsSection,
} from '@/modules/project/metrics/hooks/useProjectMetricsSection';

type ProjectMetricsSectionProps = Readonly<{
  completionPercentage: number;
  isError: boolean;
  isLoading: boolean;
  metrics: ProjectMetric[] | undefined;
  projectType: ProjectType;
}>;

const METRICS_CLASS_NAME = 'grid grid-cols-2 gap-x-6 gap-y-4 md:flex md:flex-wrap md:gap-x-12';

type ProjectMetricsHeaderProps = Readonly<{
  coverage: ProjectMetricCoverage | null;
  metricsSupported: boolean;
  showCoverage: boolean;
  showLoading: boolean;
}>;

function ProjectMetricsHeader({
  coverage,
  metricsSupported,
  showCoverage,
  showLoading,
}: ProjectMetricsHeaderProps) {
  const { t } = useTranslation();

  return (
    <div className="mb-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <h2 className="text-heading">{t('project.detail.metrics.title')}</h2>
      {coverage && showCoverage && (
        <p className="text-[0.8125rem] text-muted-foreground">
          {t('project.detail.metrics.sample', coverage)}
        </p>
      )}
      {showLoading && metricsSupported && (
        <span className="inline-flex items-center gap-2 text-[0.8125rem] text-muted-foreground">
          <Spinner aria-hidden className="size-3.5" />
          {t('project.detail.metrics.loading')}
        </span>
      )}
    </div>
  );
}

type ProjectMetricsSkeletonProps = Readonly<{
  metricTypes: ProjectMetricType[];
}>;

function ProjectMetricsSkeleton({ metricTypes }: ProjectMetricsSkeletonProps) {
  return (
    <div className={METRICS_CLASS_NAME}>
      {metricTypes.map((metricType) => (
        <div className="min-w-0" key={metricType}>
          <Skeleton className="mb-2 h-3 w-24" />
          <Skeleton className="mb-2 h-7 w-16" />
          <Skeleton className="h-3 w-28" />
        </div>
      ))}
    </div>
  );
}

type ProjectMetricsEmptyStateProps = Readonly<{
  isError: boolean;
  message: string;
}>;

function ProjectMetricsEmptyState({ isError, message }: ProjectMetricsEmptyStateProps) {
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      {isError ? (
        <AlertCircle className="size-4 shrink-0 text-warning" />
      ) : (
        <CircleDashed className="size-4 shrink-0 text-primary" />
      )}
      <span>{message}</span>
    </div>
  );
}

type ProjectMetricItemProps = Readonly<{
  item: ProjectMetricDisplayItem;
}>;

function ProjectMetricItem({ item }: ProjectMetricItemProps) {
  const { t } = useTranslation();

  return (
    <div className="min-w-0">
      <dt className="text-label">{t(item.labelKey)}</dt>
      <dd
        className={cn(
          'text-xl font-semibold tabular-nums',
          !item.calculable && 'text-muted-foreground',
        )}
      >
        {item.valueText}
      </dd>
      {!item.calculable && item.nonCalculableMessage != null && (
        <p className="mt-0.5 text-xs text-muted-foreground md:max-w-44">
          {item.nonCalculableMessage}
        </p>
      )}
    </div>
  );
}

type ProjectMetricsListProps = Readonly<{
  items: ProjectMetricDisplayItem[];
}>;

function ProjectMetricsList({ items }: ProjectMetricsListProps) {
  return (
    <dl className={METRICS_CLASS_NAME}>
      {items.map((item) => (
        <ProjectMetricItem item={item} key={item.metricType} />
      ))}
    </dl>
  );
}

export function ProjectMetricsSection({
  completionPercentage,
  isError,
  isLoading,
  metrics,
  projectType,
}: ProjectMetricsSectionProps) {
  const {
    coverage,
    emptyMessage,
    metricItems,
    metricsSupported,
    showLoading,
    skeletonMetricTypes,
  } = useProjectMetricsSection({
    completionPercentage,
    isError,
    isLoading,
    metrics,
    projectType,
  });

  if (!metricsSupported) {
    return null;
  }

  let content: ReactNode;
  if (showLoading) {
    content = <ProjectMetricsSkeleton metricTypes={skeletonMetricTypes} />;
  } else if (emptyMessage.length > 0) {
    content = <ProjectMetricsEmptyState isError={isError} message={emptyMessage} />;
  } else {
    content = <ProjectMetricsList items={metricItems} />;
  }

  return (
    <div className="pt-6">
      <ProjectMetricsHeader
        coverage={coverage}
        metricsSupported={metricsSupported}
        showCoverage={emptyMessage.length === 0}
        showLoading={showLoading}
      />

      {content}
    </div>
  );
}
