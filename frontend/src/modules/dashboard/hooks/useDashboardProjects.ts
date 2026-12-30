import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { dashboardQueryKeys } from '@/modules/dashboard/queryKeys';
import {
  getDashboardProjects,
  getDashboardProjectsErrorMessage,
} from '@/modules/dashboard/services/dashboardService';
import { type DashboardProject } from '@/modules/dashboard/types/dashboard';
import { useLoadErrorMessage } from '@/shared/hooks/useLoadErrorMessage';

type DashboardProjectsState = Readonly<{
  advancedProjects: DashboardProject[];
  errorMessage: string;
  isLoading: boolean;
  recentProjects: DashboardProject[];
  createProject: () => void;
  openProjects: () => void;
}>;

export function useDashboardProjects(): DashboardProjectsState {
  const navigate = useNavigate();
  const query = useQuery({
    queryKey: dashboardQueryKeys.projects,
    queryFn: getDashboardProjects,
  });
  const errorMessage = useLoadErrorMessage(
    query,
    getDashboardProjectsErrorMessage,
    'dashboard-projects-load-error',
  );

  return {
    advancedProjects: query.data?.advancedProjects ?? [],
    errorMessage,
    isLoading: query.isLoading,
    recentProjects: query.data?.recentProjects ?? [],
    createProject: () => navigate('/home/projects/create'),
    openProjects: () => navigate('/home/projects'),
  };
}
