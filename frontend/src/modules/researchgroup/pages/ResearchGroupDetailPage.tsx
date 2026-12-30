import { EmptyState } from '@/components/common/EmptyState';
import { LoadErrorCard } from '@/components/common/LoadErrorCard';
import { PageContainer } from '@/components/common/PageContainer';
import { ResearchGroupDetailToolbar } from '@/modules/researchgroup/components/ResearchGroupDetailToolbar';
import { ResearchGroupMembersSection } from '@/modules/researchgroup/components/ResearchGroupMembersSection';
import { ResearchGroupOverviewSection } from '@/modules/researchgroup/components/ResearchGroupOverviewSection';
import { ResearchGroupProjectsSection } from '@/modules/researchgroup/components/ResearchGroupProjectsSection';
import { useResearchGroupDetailPage } from '@/modules/researchgroup/hooks/useResearchGroupDetailPage';
import {
  type ResearchGroupAssignedProjectSummary,
  type ResearchGroupDetail,
} from '@/modules/researchgroup/types/researchGroup';
import { useTranslation } from 'react-i18next';

type ResearchGroupDetailContentProps = Readonly<{
  assignedProjects: ResearchGroupAssignedProjectSummary[];
  canCreateProjects: boolean;
  canManageResearchers: boolean;
  errorMessage: string;
  group: ResearchGroupDetail | undefined;
  hasNextProjectsPage: boolean;
  isFetchingNextProjectsPage: boolean;
  isLoading: boolean;
  isLoadingProjects: boolean;
  projectsErrorMessage: string;
  showArchivedProjects: boolean;
  onCreateProject: () => void;
  onDeleteGroup: () => void;
  onLoadMoreProjects: () => void;
  onToggleArchivedProjects: () => void;
}>;

function ResearchGroupDetailContent({
  assignedProjects,
  canCreateProjects,
  canManageResearchers,
  errorMessage,
  group,
  hasNextProjectsPage,
  isFetchingNextProjectsPage,
  isLoading,
  isLoadingProjects,
  projectsErrorMessage,
  showArchivedProjects,
  onCreateProject,
  onDeleteGroup,
  onLoadMoreProjects,
  onToggleArchivedProjects,
}: ResearchGroupDetailContentProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <ResearchGroupDetailToolbar
        canManageResearchers={canManageResearchers}
        group={group}
        onDeleted={onDeleteGroup}
      />

      {isLoading && <EmptyState status="loading">{t('researchGroup.detail.loading')}</EmptyState>}

      {errorMessage.length > 0 && <LoadErrorCard message={errorMessage} />}

      {group && (
        <>
          <ResearchGroupOverviewSection group={group} />

          <ResearchGroupProjectsSection
            activeProjects={group.activeProjects}
            assignedProjects={assignedProjects}
            canCreateProjects={canCreateProjects}
            errorMessage={projectsErrorMessage}
            hasNextProjectsPage={hasNextProjectsPage}
            isFetchingNextProjectsPage={isFetchingNextProjectsPage}
            isLoadingProjects={isLoadingProjects}
            onCreateProject={onCreateProject}
            onLoadMoreProjects={onLoadMoreProjects}
            onToggleArchivedProjects={onToggleArchivedProjects}
            showArchivedProjects={showArchivedProjects}
          />

          <ResearchGroupMembersSection canManageResearchers={canManageResearchers} group={group} />
        </>
      )}
    </div>
  );
}

export default function ResearchGroupDetailPage() {
  const {
    assignedProjects,
    canCreateProjects,
    canManageResearchers,
    createProject,
    deleteGroup,
    errorMessage,
    group,
    hasNextProjectsPage,
    isFetchingNextProjectsPage,
    isLoading,
    isLoadingProjects,
    loadMoreProjects,
    projectsErrorMessage,
    showArchivedProjects,
    toggleArchivedProjects,
  } = useResearchGroupDetailPage();

  return (
    <PageContainer>
      <ResearchGroupDetailContent
        assignedProjects={assignedProjects}
        canCreateProjects={canCreateProjects}
        canManageResearchers={canManageResearchers}
        errorMessage={errorMessage}
        group={group}
        hasNextProjectsPage={hasNextProjectsPage}
        isFetchingNextProjectsPage={isFetchingNextProjectsPage}
        isLoading={isLoading}
        isLoadingProjects={isLoadingProjects}
        projectsErrorMessage={projectsErrorMessage}
        showArchivedProjects={showArchivedProjects}
        onCreateProject={createProject}
        onDeleteGroup={deleteGroup}
        onLoadMoreProjects={loadMoreProjects}
        onToggleArchivedProjects={toggleArchivedProjects}
      />
    </PageContainer>
  );
}
