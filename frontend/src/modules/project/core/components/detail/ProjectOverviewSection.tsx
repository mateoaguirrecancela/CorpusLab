import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ProjectMetricsSection } from '@/modules/project/metrics/components/ProjectMetricsSection';
import { useProjectMetricsQuery } from '@/modules/project/shared/hooks/useProjectQueries';
import { getProjectMetricsLoadErrorMessage } from '@/modules/project/shared/services/projectService';
import { type ProjectDetail } from '@/modules/project/shared/types/project';
import { projectTypeI18nKey } from '@/modules/project/shared/utils/projectDisplayUtils';
import { type BackState } from '@/shared/hooks/useBackDestination';
import { useLoadErrorMessage } from '@/shared/hooks/useLoadErrorMessage';

type ProjectOverviewSectionProps = Readonly<{
  completionPercentage: number;
  project: ProjectDetail;
}>;

export function ProjectOverviewSection({
  completionPercentage,
  project,
}: ProjectOverviewSectionProps) {
  const { t } = useTranslation();
  const { state } = useLocation();
  const metricsEnabled = completionPercentage > 0 && project.projectType !== 'SEQ2SEQ';
  const metricsQuery = useProjectMetricsQuery(project.id, { enabled: metricsEnabled });
  const metricsErrorMessage = useLoadErrorMessage(
    metricsQuery,
    getProjectMetricsLoadErrorMessage,
    'project-metrics-load-error',
  );

  return (
    <section className="pb-2">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-10">
        <div className="min-w-0">
          <h1 className="text-display">{project.name}</h1>
          {project.description && (
            <p className="mt-2 max-w-2xl text-base text-muted-foreground">{project.description}</p>
          )}
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Badge
              render={
                <Link
                  state={
                    { from: `/home/projects/${project.id}`, fromState: state } satisfies BackState
                  }
                  to={`/home/research-groups/${project.researchGroupId}`}
                />
              }
              variant="neutral"
            >
              {project.researchGroupName}
              <ChevronRight aria-hidden />
            </Badge>
            <Badge variant="neutral">{t(projectTypeI18nKey(project.projectType))}</Badge>
          </div>
        </div>
        <p
          aria-hidden
          className="shrink-0 text-5xl leading-none font-semibold tracking-tighter tabular-nums md:text-6xl"
        >
          {completionPercentage} %
        </p>
      </div>

      <Progress
        aria-label={t('project.detail.cards.completion')}
        className="mt-4 [&_[data-slot=progress-track]]:h-2.5"
        value={completionPercentage}
      />

      <ProjectMetricsSection
        completionPercentage={completionPercentage}
        isError={metricsErrorMessage.length > 0}
        isLoading={metricsQuery.isLoading}
        metrics={metricsQuery.data}
        projectType={project.projectType}
      />
    </section>
  );
}
