import { FlaskConical, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EntitySummaryCard } from '@/components/common/EntitySummaryCard';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/common/LoadingButton';
import { EmptyState } from '@/components/common/EmptyState';
import { type ResearchGroupAssignedProjectSummary } from '@/modules/researchgroup/types/researchGroup';
import { researchGroupProjectParticipantRoleI18nKey } from '@/modules/researchgroup/utils/researchGroupUtils';

type ResearchGroupProjectsSectionProps = Readonly<{
  assignedProjects: ResearchGroupAssignedProjectSummary[];
  canCreateProjects: boolean;
  hasNextProjectsPage: boolean;
  isFetchingNextProjectsPage: boolean;
  isLoadingProjects: boolean;
  showArchivedProjects: boolean;
  onCreateProject: () => void;
  onLoadMoreProjects: () => void;
  onOpenProject: (projectId: number) => void;
  onToggleArchivedProjects: () => void;
}>;

type ResearchGroupProjectsContentProps = Readonly<{
  assignedProjects: ResearchGroupAssignedProjectSummary[];
  hasNextProjectsPage: boolean;
  isFetchingNextProjectsPage: boolean;
  isLoadingProjects: boolean;
  showArchivedProjects: boolean;
  onLoadMoreProjects: () => void;
  onOpenProject: (projectId: number) => void;
}>;

function ResearchGroupProjectsLoading() {
  const { t } = useTranslation();

  return <EmptyState status="loading">{t('project.list.loading')}</EmptyState>;
}

function ResearchGroupProjectsEmpty({
  showArchivedProjects,
}: Readonly<{ showArchivedProjects: boolean }>) {
  const { t } = useTranslation();

  return (
    <EmptyState>
      {showArchivedProjects ? t('project.list.emptyArchived') : t('project.list.empty')}
    </EmptyState>
  );
}

function ResearchGroupProjectsGrid({
  assignedProjects,
  hasNextProjectsPage,
  isFetchingNextProjectsPage,
  onLoadMoreProjects,
  onOpenProject,
}: Omit<ResearchGroupProjectsContentProps, 'isLoadingProjects' | 'showArchivedProjects'>) {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {assignedProjects.map((project) => (
          <EntitySummaryCard
            actionLabel={t('project.list.openProject')}
            completionPercentage={project.completionPercentage}
            description={project.description}
            key={project.id}
            onAction={() => onOpenProject(project.id)}
            role={project.participantRole}
            roleLabel={t(researchGroupProjectParticipantRoleI18nKey(project.participantRole))}
            title={project.name}
          />
        ))}
      </div>

      {hasNextProjectsPage && (
        <div className="mt-6 flex justify-center">
          <LoadingButton
            isLoading={isFetchingNextProjectsPage}
            loadingLabel={t('project.list.loadingMore')}
            onClick={onLoadMoreProjects}
            size="sm"
            variant="ghost"
          >
            {t('project.list.loadMore')}
          </LoadingButton>
        </div>
      )}
    </>
  );
}

function ResearchGroupProjectsContent({
  assignedProjects,
  hasNextProjectsPage,
  isFetchingNextProjectsPage,
  isLoadingProjects,
  showArchivedProjects,
  onLoadMoreProjects,
  onOpenProject,
}: ResearchGroupProjectsContentProps) {
  if (isLoadingProjects) {
    return <ResearchGroupProjectsLoading />;
  }

  if (assignedProjects.length === 0) {
    return <ResearchGroupProjectsEmpty showArchivedProjects={showArchivedProjects} />;
  }

  return (
    <ResearchGroupProjectsGrid
      assignedProjects={assignedProjects}
      hasNextProjectsPage={hasNextProjectsPage}
      isFetchingNextProjectsPage={isFetchingNextProjectsPage}
      onLoadMoreProjects={onLoadMoreProjects}
      onOpenProject={onOpenProject}
    />
  );
}

export function ResearchGroupProjectsSection({
  assignedProjects,
  canCreateProjects,
  hasNextProjectsPage,
  isFetchingNextProjectsPage,
  isLoadingProjects,
  showArchivedProjects,
  onCreateProject,
  onLoadMoreProjects,
  onOpenProject,
  onToggleArchivedProjects,
}: ResearchGroupProjectsSectionProps) {
  const { t } = useTranslation();

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-heading">
          <FlaskConical className="size-7" />
          {t('researchGroup.detail.projects')}
        </h2>

        <div className="flex items-center gap-4">
          <Button
            aria-pressed={showArchivedProjects}
            onClick={onToggleArchivedProjects}
            size="sm"
            type="button"
            variant="ghost"
          >
            {showArchivedProjects ? t('project.list.viewActive') : t('project.list.viewArchived')}
          </Button>

          {canCreateProjects && (
            <Button onClick={onCreateProject} type="button">
              <Plus className="size-4" />
              {t('researchGroup.detail.newProject')}
            </Button>
          )}
        </div>
      </div>

      <ResearchGroupProjectsContent
        assignedProjects={assignedProjects}
        hasNextProjectsPage={hasNextProjectsPage}
        isFetchingNextProjectsPage={isFetchingNextProjectsPage}
        isLoadingProjects={isLoadingProjects}
        showArchivedProjects={showArchivedProjects}
        onLoadMoreProjects={onLoadMoreProjects}
        onOpenProject={onOpenProject}
      />
    </section>
  );
}
