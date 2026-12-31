import { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTranslation } from 'react-i18next';
import { OptionSelect } from '@/components/common/OptionSelect';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { Skeleton } from '@/components/ui/skeleton';
import { DashboardPanel } from '@/modules/dashboard/components/DashboardPanel';
import {
  type AnnotationTrendDatum,
  type AnnotationTrendFilterOption,
  type AnnotationTrendSeries,
} from '@/modules/dashboard/types/dashboard';

type AnnotationTrendsChartProps = Readonly<{
  data: AnnotationTrendDatum[];
  errorMessage: string;
  filterOptions: AnnotationTrendFilterOption[];
  isLoading: boolean;
  selectedGroupFilter: string;
  series: AnnotationTrendSeries[];
  onGroupFilterChange: (value: string) => void;
}>;

type TrendTooltipPayload = Readonly<{
  color?: string;
  name?: string;
  payload?: AnnotationTrendDatum;
  value?: number | string;
}>;

type AnnotationTrendTooltipProps = Readonly<{
  active?: boolean;
  label?: string;
  payload?: TrendTooltipPayload[];
}>;

function AnnotationTrendTooltip({ active, label, payload }: AnnotationTrendTooltipProps) {
  const { t } = useTranslation();

  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const total = payload.reduce((sum, item) => {
    if (typeof item.value !== 'number') {
      return sum;
    }

    return sum + item.value;
  }, 0);

  return (
    <div className="min-w-48 rounded-lg bg-popover px-3 py-2 shadow-edge">
      <p className="text-label">{label}</p>
      <p className="mt-1 text-sm font-semibold text-foreground">
        {t('home.dashboard.trends.total', { count: total })}
      </p>
      <div className="mt-2 space-y-1">
        {payload.map((item) => (
          <div className="flex items-center justify-between gap-4 text-xs" key={item.name}>
            <span className="inline-flex min-w-0 items-center gap-2 text-muted-foreground">
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span className="truncate">{item.name}</span>
            </span>
            <span className="font-semibold tabular-nums text-foreground">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResearchGroupFilter({
  options,
  value,
  onChange,
}: Readonly<{
  options: AnnotationTrendFilterOption[];
  value: string;
  onChange: (value: string) => void;
}>) {
  const { t } = useTranslation();

  return (
    <div className="w-44 md:[&_[data-slot=select-trigger]]:h-9 [&_[data-slot=select-trigger]]:rounded-full">
      <label className="sr-only" htmlFor="annotation-trends-group-filter">
        {t('home.dashboard.trends.filterLabel')}
      </label>
      <OptionSelect
        id="annotation-trends-group-filter"
        onValueChange={onChange}
        options={options}
        value={value}
      />
    </div>
  );
}

// Series colours come from the backend and are too dark for the dark theme, which lightens them.
function seriesColor(color: string): string {
  return `color-mix(in srgb, ${color} var(--chart-series-strength), white)`;
}

type AnnotationTrendAreaChartProps = Readonly<{
  data: AnnotationTrendDatum[];
  isAnimated: boolean;
  series: AnnotationTrendSeries[];
}>;

function AnnotationTrendAreaChart({ data, isAnimated, series }: AnnotationTrendAreaChartProps) {
  return (
    <>
      <div className="h-56 min-w-0">
        <ResponsiveContainer height="100%" width="100%">
          <AreaChart data={data} margin={{ bottom: 0, left: -28, right: 12, top: 8 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis
              axisLine={false}
              dataKey="dayLabel"
              tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
              tickLine={false}
              tickMargin={8}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
              tickLine={false}
            />
            <Tooltip
              content={<AnnotationTrendTooltip />}
              cursor={{ stroke: 'var(--input)', strokeWidth: 1 }}
            />
            {series.map((item) => (
              <Area
                animationDuration={400}
                animationEasing="ease-out"
                activeDot={{ r: 5, stroke: 'var(--card)', strokeWidth: 2 }}
                dataKey={item.dataKey}
                fill={seriesColor(item.color)}
                fillOpacity={0.1}
                // With 'auto' it still respects the reduced motion of the system.
                isAnimationActive={isAnimated ? 'auto' : false}
                key={item.dataKey}
                name={item.name}
                stroke={seriesColor(item.color)}
                strokeWidth={2}
                type="monotone"
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {series.map((item) => (
          <li className="flex items-center gap-1.5" key={item.dataKey}>
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: seriesColor(item.color) }}
            />
            {item.name}
          </li>
        ))}
      </ul>
    </>
  );
}

export function AnnotationTrendsChart({
  data,
  errorMessage,
  filterOptions,
  isLoading,
  selectedGroupFilter,
  series,
  onGroupFilterChange,
}: AnnotationTrendsChartProps) {
  const { t } = useTranslation();
  // The page already fades in: only a change of group is animated, to follow what changes.
  const [hasChangedGroup, setHasChangedGroup] = useState(false);
  const hasChartData = data.length > 0 && series.length > 0;

  function handleGroupFilterChange(value: string) {
    setHasChangedGroup(true);
    onGroupFilterChange(value);
  }

  function renderChartContent() {
    if (isLoading) {
      return (
        <LoadingSkeleton label={t('home.dashboard.loading.trends')}>
          <Skeleton className="h-56 rounded-xl" />
          <Skeleton className="mt-3 h-4 w-64" />
        </LoadingSkeleton>
      );
    }

    if (errorMessage.length > 0) {
      return (
        <EmptyState boxed className="h-72" status="error">
          {errorMessage}
        </EmptyState>
      );
    }

    if (hasChartData) {
      return <AnnotationTrendAreaChart data={data} isAnimated={hasChangedGroup} series={series} />;
    }

    return (
      <EmptyState boxed className="h-72">
        {t('home.dashboard.empty.trends')}
      </EmptyState>
    );
  }

  return (
    <DashboardPanel
      action={
        <ResearchGroupFilter
          options={filterOptions}
          value={selectedGroupFilter}
          onChange={handleGroupFilterChange}
        />
      }
      title={t('home.dashboard.trends.title')}
    >
      {renderChartContent()}
    </DashboardPanel>
  );
}
