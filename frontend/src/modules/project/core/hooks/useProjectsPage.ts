import { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { useArchivedFilter } from '@/modules/project/shared/hooks/useArchivedFilter';
import { useMyAssignedProjectsQuery } from '@/modules/project/shared/hooks/useProjectQueries';
import { getProjectsLoadErrorMessage } from '@/modules/project/shared/services/projectService';
import { type ProjectAssignedSummary } from '@/modules/project/shared/types/project';
import { useLoadErrorMessage } from '@/shared/hooks/useLoadErrorMessage';

type ProjectsPageState = Readonly<{
  errorMessage: string;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isLoading: boolean;
  projects: ProjectAssignedSummary[];
  showArchived: boolean;
  loadMoreProjects: () => void;
  openCreateProject: () => void;
  toggleArchived: () => void;
}>;

export function useProjectsPage(): ProjectsPageState {
  const navigate = useNavigate();
  const { showArchived, toggleArchived } = useArchivedFilter();

  const projectsQuery = useMyAssignedProjectsQuery(showArchived);
  const { data, isLoading, hasNextPage, fetchNextPage, isFetchingNextPage } = projectsQuery;

  const projects = useMemo(() => data?.pages.flatMap((page) => page.content) ?? [], [data]);
  const errorMessage = useLoadErrorMessage(
    projectsQuery,
    getProjectsLoadErrorMessage,
    'projects-load-error',
  );

  return {
    errorMessage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    projects,
    showArchived,
    loadMoreProjects: () => {
      void fetchNextPage();
    },
    openCreateProject: () => navigate('/home/projects/create'),
    toggleArchived,
  };
}
