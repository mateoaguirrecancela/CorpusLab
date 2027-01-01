import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { useLoadErrorMessage } from '@/shared/hooks/useLoadErrorMessage';
import { useArchivedFilter } from '@/modules/project/shared/hooks/useArchivedFilter';
import { useResearchGroupDetailQuery } from '@/modules/researchgroup/hooks/useResearchGroupQueries';
import { useResearchGroupAssignedProjectsQuery } from '@/modules/researchgroup/hooks/useResearchGroupProjectQueries';
import { getResearchGroupProjectsLoadErrorMessage } from '@/modules/researchgroup/services/researchGroupProjectService';
import { getResearchGroupDetailErrorMessage } from '@/modules/researchgroup/services/researchGroupService';
import {
  type ResearchGroupAssignedProjectSummary,
  type ResearchGroupDetail,
} from '@/modules/researchgroup/types/researchGroup';
import {
  getAssignedProjectsFromPages,
  isValidResearchGroupId,
} from '@/modules/researchgroup/utils/researchGroupDetailPage';

type ResearchGroupDetailPageState = Readonly<{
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
  createProject: () => void;
  deleteGroup: () => void;
  loadMoreProjects: () => void;
  toggleArchivedProjects: () => void;
}>;

export function useResearchGroupDetailPage(): ResearchGroupDetailPageState {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();

  const numericGroupId = Number(id);
  const isInvalidGroupId = !isValidResearchGroupId(numericGroupId);
  const { showArchived: showArchivedProjects, toggleArchived: toggleArchivedProjects } =
    useArchivedFilter();
  const groupQuery = useResearchGroupDetailQuery(numericGroupId);
  const { data: group, isLoading } = groupQuery;

  const loadErrorMessage = useLoadErrorMessage(
    groupQuery,
    getResearchGroupDetailErrorMessage,
    'research-group-detail-load-error',
  );
  const errorMessage = isInvalidGroupId
    ? t('researchGroup.errors.invalidGroupId')
    : loadErrorMessage;

  const projectsQuery = useResearchGroupAssignedProjectsQuery(numericGroupId, showArchivedProjects);
  const {
    data: assignedProjectsData,
    isLoading: isLoadingProjects,
    hasNextPage: hasNextProjectsPage,
    fetchNextPage: fetchNextProjectsPage,
    isFetchingNextPage: isFetchingNextProjectsPage,
  } = projectsQuery;

  const assignedProjects = getAssignedProjectsFromPages(assignedProjectsData);
  const projectsErrorMessage = useLoadErrorMessage(
    projectsQuery,
    getResearchGroupProjectsLoadErrorMessage,
    'group-projects-load-error',
  );

  return {
    assignedProjects,
    canCreateProjects: group?.canCreateProjects ?? false,
    canManageResearchers: group?.canManageResearchers ?? false,
    errorMessage,
    group,
    hasNextProjectsPage,
    isFetchingNextProjectsPage,
    isLoading,
    isLoadingProjects,
    projectsErrorMessage,
    showArchivedProjects,
    createProject: () => {
      if (group) {
        navigate(`/home/projects/create?groupId=${group.id}`);
      }
    },
    deleteGroup: () => navigate('/home/research-groups', { replace: true }),
    loadMoreProjects: () => {
      void fetchNextProjectsPage();
    },
    toggleArchivedProjects,
  };
}
