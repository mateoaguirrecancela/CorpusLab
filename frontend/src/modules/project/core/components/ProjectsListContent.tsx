import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { EmptyState } from '@/components/common/EmptyState';
import { EntityList, EntityListSkeleton, EntityRow } from '@/components/common/EntityList';
import { LoadingSkeleton } from '@/components/common/LoadingSkeleton';
import { LoadingButton } from '@/components/common/LoadingButton';
import { type ProjectAssignedSummary } from '@/modules/project/shared/types/project';
import { participantRoleI18nKey } from '@/modules/project/shared/utils/projectDisplayUtils';
import { type BackState } from '@/shared/hooks/useBackDestination';

type ProjectsListContentProps = Readonly<{
  errorMessage: string;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isLoading: boolean;
  projects: ProjectAssignedSummary[];
  showArchived: boolean;
  /** Off inside a group, where every project belongs to it. */
  showGroup?: boolean;
  onLoadMore: () => void;
}>;

export function ProjectsListContent({
  errorMessage,
  hasNextPage,
  isFetchingNextPage,
  isLoading,
  projects,
  showArchived,
  showGroup = true,
  onLoadMore,
}: ProjectsListContentProps) {
  const { t } = useTranslation();
  const { pathname, search, state } = useLocation();
  const backState: BackState = { from: pathname + search, fromState: state };

  if (isLoading) {
    return (
      <LoadingSkeleton label={t('project.list.loading')}>
        <EntityListSkeleton hasMeta={showGroup} hasProgress />
      </LoadingSkeleton>
    );
  }

  if (errorMessage.length > 0) {
    return <EmptyState status="error">{errorMessage}</EmptyState>;
  }

  if (projects.length === 0) {
    return (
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
            linkState={backState}
            meta={showGroup ? project.researchGroupName : undefined}
            roleLabel={t(participantRoleI18nKey(project.participantRole))}
            title={project.name}
            to={`/home/projects/${project.id}`}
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
