import { CalendarDays, FolderKanban, Layers } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { ProjectMetricsSection } from '@/modules/project/metrics/components/ProjectMetricsSection';
import { useProjectMetricsQuery } from '@/modules/project/shared/hooks/useProjectQueries';
import { type ProjectDetail } from '@/modules/project/shared/types/project';
import { projectTypeI18nKey } from '@/modules/project/shared/utils/projectDisplayUtils';
import { formatDate } from '@/modules/project/shared/utils/projectUtils';

type ProjectOverviewSectionProps = Readonly<{
  colors: Readonly<{
    bar: string;
    text: string;
  }>;
  completionPercentage: number;
  project: ProjectDetail;
}>;

export function ProjectOverviewSection({
  colors,
  completionPercentage,
  project,
}: ProjectOverviewSectionProps) {
  const { t } = useTranslation();
  const metricsEnabled = completionPercentage > 0 && project.projectType !== 'SEQ2SEQ';
  const {
    data: metrics,
    isError: metricsError,
    isLoading: metricsLoading,
  } = useProjectMetricsQuery(project.id, { enabled: metricsEnabled });

  return (
    <Card>
      <CardContent>
        <h1 className="text-title">{project.name}</h1>
        {project.description && (
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted-foreground">
            {project.description}
          </p>
        )}

        <div className="flex flex-col gap-6 pt-6 md:flex-row md:justify-between">
          <div>
            <p className="mb-1 text-label">{t('project.detail.cards.group')}</p>
            <p className="flex items-center gap-2 text-sm font-medium text-foreground">
              <FolderKanban className="size-4 text-primary" />
              {project.researchGroupName}
            </p>
          </div>
          <div>
            <p className="mb-1 text-label">{t('project.detail.cards.type')}</p>
            <p className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Layers className="size-4 text-primary" />
              {t(projectTypeI18nKey(project.projectType))}
            </p>
          </div>
          <div>
            <p className="mb-1 text-label">{t('project.detail.cards.createdAt')}</p>
            <p className="flex items-center gap-2 text-sm font-medium text-foreground">
              <CalendarDays className="size-4 text-primary" />
              {formatDate(project.createdAt)}
            </p>
          </div>
        </div>

        <div className="pt-6">
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <p className="text-label">{t('project.detail.cards.completion')}</p>
            <span className={`text-sm font-bold ${colors.text}`}>{completionPercentage}%</span>
          </div>
          <Progress
            aria-label={t('project.detail.cards.completion')}
            indicatorClassName={colors.bar}
            value={completionPercentage}
          />
        </div>
        <ProjectMetricsSection
          completionPercentage={completionPercentage}
          isError={metricsError}
          isLoading={metricsLoading}
          metrics={metrics}
          projectType={project.projectType}
        />
      </CardContent>
    </Card>
  );
}
