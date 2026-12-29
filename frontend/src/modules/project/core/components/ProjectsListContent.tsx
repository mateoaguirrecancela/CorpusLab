import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { EntitySummaryCard } from '@/components/common/EntitySummaryCard';
import { LoadingButton } from '@/components/common/LoadingButton';
import { type ProjectAssignedSummary } from '@/modules/project/shared/types/project';
import { participantRoleI18nKey } from '@/modules/project/shared/utils/projectDisplayUtils';

type ProjectsListContentProps = Readonly<{
  errorMessage: string;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isLoading: boolean;
  projects: ProjectAssignedSummary[];
  showArchived: boolean;
  onLoadMore: () => void;
  onOpenProject: (projectId: number) => void;
}>;

export function ProjectsListContent({
  errorMessage,
  hasNextPage,
  isFetchingNextPage,
  isLoading,
  projects,
  showArchived,
  onLoadMore,
  onOpenProject,
}: ProjectsListContentProps) {
  const { t } = useTranslation();

  return (
    <div className="mt-6">
      {isLoading && <EmptyState status="loading">{t('project.list.loading')}</EmptyState>}

      {!isLoading && errorMessage.length === 0 && projects.length === 0 && (
        <EmptyState>
          {showArchived ? t('project.list.emptyArchived') : t('project.list.empty')}
        </EmptyState>
      )}

      {!isLoading && projects.length > 0 && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => {
              const roleLabel = t(participantRoleI18nKey(project.participantRole));

              return (
                <EntitySummaryCard
                  actionLabel={t('project.list.openProject')}
                  completionPercentage={project.completionPercentage}
                  description={project.description}
                  footerMeta={{
                    kind: 'research-group',
                    text: project.researchGroupName,
                  }}
                  key={project.id}
                  onAction={() => onOpenProject(project.id)}
                  roleLabel={roleLabel}
                  role={project.participantRole}
                  title={project.name}
                />
              );
            })}
          </div>

          {hasNextPage && (
            <div className="mt-6 flex justify-center">
              <LoadingButton
                isLoading={isFetchingNextPage}
                loadingLabel={t('project.list.loadingMore')}
                onClick={onLoadMore}
                size="sm"
                variant="ghost"
              >
                {t('project.list.loadMore')}
              </LoadingButton>
            </div>
          )}
        </>
      )}
    </div>
  );
}
