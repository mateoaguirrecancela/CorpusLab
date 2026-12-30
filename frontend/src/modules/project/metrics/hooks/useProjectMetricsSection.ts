import { useMemo } from 'react';
import { type TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import {
  type ProjectMetric,
  type ProjectMetricStatus,
  type ProjectMetricType,
  type ProjectType,
} from '@/modules/project/shared/types/project';

export const PROJECT_METRIC_ORDER: ProjectMetricType[] = [
  'COHENS_KAPPA',
  'KRIPPENDORFFS_ALPHA',
  'FLEISS_KAPPA',
  'XRR',
  'SPAN_OVERLAP_F1',
];

const STATUS_TRANSLATION_KEYS: Record<ProjectMetricStatus, string> = {
  CALCULABLE: 'project.detail.metrics.status.calculable',
  NO_ANNOTATIONS: 'project.detail.metrics.status.noAnnotations',
  INSUFFICIENT_ANNOTATORS: 'project.detail.metrics.status.insufficientAnnotators',
  INSUFFICIENT_ITEMS: 'project.detail.metrics.status.insufficientItems',
  NO_SHARED_ITEMS: 'project.detail.metrics.status.noSharedItems',
  NO_VALID_PAIRS: 'project.detail.metrics.status.noValidPairs',
  UNDEFINED: 'project.detail.metrics.status.undefined',
};

type UseProjectMetricsSectionParams = Readonly<{
  completionPercentage: number;
  isError: boolean;
  isLoading: boolean;
  metrics: ProjectMetric[] | undefined;
  projectType: ProjectType;
}>;

export type ProjectMetricCoverage = Readonly<{
  annotators: number;
  items: number;
}>;

export type ProjectMetricDisplayItem = Readonly<{
  calculable: boolean;
  labelKey: string;
  metricType: ProjectMetricType;
  nonCalculableMessage: string | null;
  valueText: string;
  valueToneClassName: string;
}>;

type UseProjectMetricsSectionResult = Readonly<{
  coverage: ProjectMetricCoverage | null;
  emptyMessage: string;
  metricItems: ProjectMetricDisplayItem[];
  metricsSupported: boolean;
  showLoading: boolean;
  skeletonMetricTypes: ProjectMetricType[];
}>;

function metricLabelKey(metricType: ProjectMetricType): string {
  return `project.detail.metrics.labels.${metricType}`;
}

function metricReasonKey(metric: ProjectMetric): string {
  return `project.detail.metrics.reasons.${metric.metricType}.${metric.status}`;
}

function metricValue(metric: ProjectMetric): number | null {
  const rawValue = metric.value as unknown;
  if (rawValue == null || rawValue === 'NaN') {
    return null;
  }

  const numericValue = typeof rawValue === 'number' ? rawValue : Number(rawValue);
  return Number.isFinite(numericValue) ? numericValue : null;
}

/*
 * Krippendorff's limits: reliable from 0.8, only tentative conclusions from 0.667.
 * They are the usual ones for kappa and alpha (Artstein and Poesio, 2008). XRR and F1 have no
 * agreed limits, so there they are only a guide.
 */
const RELIABLE_VALUE = 0.8;
const TENTATIVE_VALUE = 0.667;

function valueToneClassName(value: number | null): string {
  if (value == null) {
    return 'text-muted-foreground';
  }

  // As shown, with three decimals: 0.7996 reads as 0.800.
  const shownValue = Math.round(value * 1000) / 1000;
  if (shownValue >= RELIABLE_VALUE) {
    return 'text-success';
  }

  return shownValue >= TENTATIVE_VALUE ? 'text-caution' : 'text-destructive';
}

function metricCoverage(metrics: ProjectMetric[]): ProjectMetricCoverage | null {
  if (metrics.length === 0) {
    return null;
  }

  const annotators = Math.max(...metrics.map((metric) => metric.annotatorCount));
  const items = Math.max(...metrics.map((metric) => metric.itemCount));
  return annotators > 0 || items > 0 ? { annotators, items } : null;
}

function detailNumber(metric: ProjectMetric, key: string): number | null {
  const value = metric.details?.[key];
  const numericValue = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(numericValue) && numericValue > 0 ? numericValue : null;
}

function detailFiniteNumber(metric: ProjectMetric, key: string): number | null {
  const value = metric.details?.[key];
  const numericValue = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(numericValue) ? numericValue : null;
}

function countKey(key: string, count: number): string {
  return `project.detail.metrics.counts.${key}.${count === 1 ? 'one' : 'other'}`;
}

function xrrUndefinedMessage(metric: ProjectMetric, t: TFunction): string | null {
  const groupAIrr = detailFiniteNumber(metric, 'groupXIrr');
  if (groupAIrr != null && groupAIrr <= 0) {
    return t('project.detail.metrics.reasons.XRR.IRR_NOT_POSITIVE', { group: 'A' });
  }

  const groupBIrr = detailFiniteNumber(metric, 'groupYIrr');
  if (groupBIrr != null && groupBIrr <= 0) {
    return t('project.detail.metrics.reasons.XRR.IRR_NOT_POSITIVE', { group: 'B' });
  }

  return null;
}

function fleissInsufficientItemsMessage(metric: ProjectMetric, t: TFunction): string | null {
  const missingRatings = detailNumber(metric, 'missingRatings');
  if (missingRatings == null) {
    return null;
  }
  return t(countKey('missingAnnotation', missingRatings), { count: missingRatings });
}

function xrrInsufficientAnnotatorsMessage(metric: ProjectMetric, t: TFunction): string | null {
  const missingGroups = detailNumber(metric, 'missingRaterGroups');
  if (missingGroups == null) {
    return null;
  }
  return t(countKey('missingGroup', missingGroups), { count: missingGroups });
}

function insufficientAnnotatorsMessage(metric: ProjectMetric, t: TFunction): string | null {
  const missingAnnotators =
    detailNumber(metric, 'missingAnnotators') ?? Math.max(0, 2 - metric.annotatorCount);
  if (missingAnnotators <= 0) {
    return null;
  }
  return t(countKey('missingAnnotator', missingAnnotators), { count: missingAnnotators });
}

function insufficientItemsMessage(metric: ProjectMetric, t: TFunction): string | null {
  const missingItems =
    detailNumber(metric, 'missingCompleteUnits') ?? detailNumber(metric, 'skippedUnits');
  if (missingItems == null) {
    return null;
  }
  return t(countKey('missingItem', missingItems), { count: missingItems });
}

function countedNonCalculableMessage(metric: ProjectMetric, t: TFunction): string | null {
  if (metric.metricType === 'XRR' && metric.status === 'UNDEFINED') {
    return xrrUndefinedMessage(metric, t);
  }

  if (metric.metricType === 'FLEISS_KAPPA' && metric.status === 'INSUFFICIENT_ITEMS') {
    const message = fleissInsufficientItemsMessage(metric, t);
    if (message != null) {
      return message;
    }
  }

  if (metric.metricType === 'XRR' && metric.status === 'INSUFFICIENT_ANNOTATORS') {
    const message = xrrInsufficientAnnotatorsMessage(metric, t);
    if (message != null) {
      return message;
    }
  }

  if (metric.status === 'INSUFFICIENT_ANNOTATORS') {
    return insufficientAnnotatorsMessage(metric, t);
  }

  if (metric.status === 'INSUFFICIENT_ITEMS') {
    return insufficientItemsMessage(metric, t);
  }

  return null;
}

function nonCalculableMessage(metric: ProjectMetric, t: TFunction): string {
  const countedMessage = countedNonCalculableMessage(metric, t);
  if (countedMessage != null) {
    return countedMessage;
  }

  const translatedReason = t(metricReasonKey(metric), {
    annotators: metric.annotatorCount,
    defaultValue: '',
    items: metric.itemCount,
  });

  if (translatedReason.length > 0) {
    return translatedReason;
  }

  const genericReason = t(`project.detail.metrics.reasons.generic.${metric.status}`, {
    annotators: metric.annotatorCount,
    defaultValue: '',
    items: metric.itemCount,
  });
  if (genericReason.length > 0) {
    return genericReason;
  }

  const statusKey = STATUS_TRANSLATION_KEYS[metric.status] ?? STATUS_TRANSLATION_KEYS.UNDEFINED;
  return t(statusKey);
}

export function useProjectMetricsSection({
  completionPercentage,
  isError,
  isLoading,
  metrics,
  projectType,
}: UseProjectMetricsSectionParams): UseProjectMetricsSectionResult {
  const { i18n, t } = useTranslation();
  const formatter = useMemo(
    () =>
      new Intl.NumberFormat(i18n.resolvedLanguage ?? i18n.language, {
        maximumFractionDigits: 3,
        minimumFractionDigits: 3,
      }),
    [i18n.language, i18n.resolvedLanguage],
  );
  const metricsSupported = projectType !== 'SEQ2SEQ';
  const sortedMetrics = useMemo(
    () =>
      [...(metrics ?? [])].sort(
        (left, right) =>
          PROJECT_METRIC_ORDER.indexOf(left.metricType) -
          PROJECT_METRIC_ORDER.indexOf(right.metricType),
      ),
    [metrics],
  );
  const coverage = metricCoverage(sortedMetrics);
  const showLoading = isLoading && metricsSupported && completionPercentage > 0;
  const skeletonMetricTypes = PROJECT_METRIC_ORDER.slice(0, projectType === 'NER' ? 5 : 4);

  let emptyMessage = '';
  if (!metricsSupported) {
    emptyMessage = t('project.detail.metrics.unsupported');
  } else if (completionPercentage <= 0) {
    emptyMessage = t('project.detail.metrics.emptyNoProgress');
  } else if (isError) {
    emptyMessage = t('project.detail.metrics.unavailable');
  } else if (!isLoading && sortedMetrics.length === 0) {
    emptyMessage = t('project.detail.metrics.empty');
  }

  const metricItems = sortedMetrics.map<ProjectMetricDisplayItem>((metric) => {
    const value = metricValue(metric);
    const calculable = metric.calculable && value != null;

    return {
      calculable,
      labelKey: metricLabelKey(metric.metricType),
      metricType: metric.metricType,
      nonCalculableMessage: calculable ? null : nonCalculableMessage(metric, t),
      valueText: calculable ? formatter.format(value) : t('project.detail.metrics.notAvailable'),
      valueToneClassName: valueToneClassName(calculable ? value : null),
    };
  });

  return {
    coverage,
    emptyMessage,
    metricItems,
    metricsSupported,
    showLoading,
    skeletonMetricTypes,
  };
}
