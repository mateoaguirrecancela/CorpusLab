import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { EntityList, EntityRow } from '@/components/common/EntityList';
import { LoadingButton } from '@/components/common/LoadingButton';
import { type ProjectAssignedSummary } from '@/modules/project/shared/types/project';
import { participantRoleI18nKey } from '@/modules/project/shared/utils/projectDisplayUtils';

type ProjectsListContentProps = Readonly<{
  errorMessage?: string;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isLoading: boolean;
  projects: ProjectAssignedSummary[];
  showArchived: boolean;
  /** Off inside a group, where every project belongs to it. */
  showGroup?: boolean;
  onLoadMore: () => void;
  onOpenProject: (projectId: number) => void;
}>;

export function ProjectsListContent({
  errorMessage = '',
  hasNextPage,
  isFetchingNextPage,
  isLoading,
  projects,
  showArchived,
  showGroup = true,
  onLoadMore,
  onOpenProject,
}: ProjectsListContentProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return <EmptyState status="loading">{t('project.list.loading')}</EmptyState>;
  }

  if (projects.length === 0) {
    return errorMessage.length > 0 ? null : (
      <EmptyState>
        {showArchived ? t('project.list.emptyArchived') : t('project.list.empty')}
      </EmptyState>
    );
  }

  return (
    <>
      <EntityList>
        {projects.map((project) => (
          <EntityRow
            completionPercentage={project.completionPercentage}
            description={project.description}
            key={project.id}
            meta={showGroup ? project.researchGroupName : undefined}
            onOpen={() => onOpenProject(project.id)}
            roleLabel={t(participantRoleI18nKey(project.participantRole))}
            title={project.name}
          />
        ))}
      </EntityList>

      {hasNextPage && (
        <div className="mt-3 flex justify-center">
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
  );
}
