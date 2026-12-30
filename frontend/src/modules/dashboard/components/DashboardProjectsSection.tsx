import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { EntityList, EntityRow } from '@/components/common/EntityList';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/common/EmptyState';
import { type DashboardProject } from '@/modules/dashboard/types/dashboard';
import { participantRoleI18nKey } from '@/modules/project/shared/utils/projectDisplayUtils';
import { type BackState } from '@/shared/hooks/useBackDestination';

type DashboardProjectsSectionProps = Readonly<{
  advancedProjects: DashboardProject[];
  errorMessage: string;
  isLoading: boolean;
  recentProjects: DashboardProject[];
  onOpenProjects: () => void;
}>;

type ProjectsView = 'recent' | 'advanced';

/** The rows of the list have their own padding; a message needs it to match the other cards. */
const MESSAGE_CLASS_NAME = 'pt-2';

export function DashboardProjectsSection({
  advancedProjects,
  errorMessage,
  isLoading,
  recentProjects,
  onOpenProjects,
}: DashboardProjectsSectionProps) {
  const { t } = useTranslation();
  const [view, setView] = useState<ProjectsView>('recent');
  const projects = view === 'recent' ? recentProjects : advancedProjects;

  function renderProjects() {
    if (isLoading) {
      return (
        <EmptyState className={MESSAGE_CLASS_NAME} status="loading">
          {t('home.dashboard.loading.projects')}
        </EmptyState>
      );
    }

    if (errorMessage.length > 0) {
      return (
        <EmptyState className={MESSAGE_CLASS_NAME} status="error">
          {errorMessage}
        </EmptyState>
      );
    }

    if (projects.length === 0) {
      return (
        <EmptyState className={MESSAGE_CLASS_NAME}>
          {view === 'recent'
            ? t('home.dashboard.empty.recentProjects')
            : t('home.dashboard.empty.advancedProjects')}
        </EmptyState>
      );
    }

    return (
      <EntityList>
        {projects.map((project) => (
          <EntityRow
            completionPercentage={project.completionPercentage}
            description={project.researchGroupName}
            key={project.id}
            linkState={{ from: '/home' } satisfies BackState}
            roleLabel={t(participantRoleI18nKey(project.participantRole))}
            title={project.name}
            to={`/home/projects/${project.id}`}
          />
        ))}
      </EntityList>
    );
  }

  return (
    <Card>
      <CardContent>
        <div className="mb-3 flex items-center justify-between gap-3">
          <SegmentedControl
            label={t('home.dashboard.projects.viewLabel')}
            onValueChange={setView}
            options={[
              { label: t('home.dashboard.projects.recentTitle'), value: 'recent' },
              { label: t('home.dashboard.projects.advancedTitle'), value: 'advanced' },
            ]}
            value={view}
          />
          <Button onClick={onOpenProjects} type="button" variant="ghost">
            {t('home.dashboard.projects.viewAll')}
          </Button>
        </div>

        {renderProjects()}
      </CardContent>
    </Card>
  );
}
