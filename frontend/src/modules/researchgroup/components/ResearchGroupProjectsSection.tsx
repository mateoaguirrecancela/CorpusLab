import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ProjectsListContent } from '@/modules/project/core/components/ProjectsListContent';
import { ArchivedFilter } from '@/modules/project/shared/components/ArchivedFilter';
import { type ResearchGroupAssignedProjectSummary } from '@/modules/researchgroup/types/researchGroup';

type ResearchGroupProjectsSectionProps = Readonly<{
  activeProjects: number;
  assignedProjects: ResearchGroupAssignedProjectSummary[];
  canCreateProjects: boolean;
  hasNextProjectsPage: boolean;
  isFetchingNextProjectsPage: boolean;
  isLoadingProjects: boolean;
  showArchivedProjects: boolean;
  onCreateProject: () => void;
  onLoadMoreProjects: () => void;
  onToggleArchivedProjects: () => void;
}>;

export function ResearchGroupProjectsSection({
  activeProjects,
  assignedProjects,
  canCreateProjects,
  hasNextProjectsPage,
  isFetchingNextProjectsPage,
  isLoadingProjects,
  showArchivedProjects,
  onCreateProject,
  onLoadMoreProjects,
  onToggleArchivedProjects,
}: ResearchGroupProjectsSectionProps) {
  const { t } = useTranslation();
  const { pathname, state } = useLocation();

  return (
    <Card>
      <CardContent>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-heading">
            {t('researchGroup.detail.projects')}{' '}
            <span className="font-normal text-muted-foreground">
              {t('researchGroup.detail.activeCount', { count: activeProjects })}
            </span>
          </h2>

          <div className="flex items-center gap-2 max-md:w-full max-md:flex-wrap max-md:*:flex-1">
            <ArchivedFilter
              onToggle={onToggleArchivedProjects}
              showArchived={showArchivedProjects}
            />

            {canCreateProjects && (
              <Button onClick={onCreateProject} type="button" variant="outline">
                <Plus className="size-4" />
                {t('researchGroup.detail.newProject')}
              </Button>
            )}
          </div>
        </div>

        <ProjectsListContent
          backState={{ from: pathname, fromState: state }}
          hasNextPage={hasNextProjectsPage}
          isFetchingNextPage={isFetchingNextProjectsPage}
          isLoading={isLoadingProjects}
          onLoadMore={onLoadMoreProjects}
          projects={assignedProjects}
          showArchived={showArchivedProjects}
          showGroup={false}
        />
      </CardContent>
    </Card>
  );
}
