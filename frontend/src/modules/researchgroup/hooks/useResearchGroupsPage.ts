import { useLoadErrorMessage } from '@/shared/hooks/useLoadErrorMessage';
import {
  useResearchGroupInvitationsQuery,
  useResearchGroupsQuery,
} from '@/modules/researchgroup/hooks/useResearchGroupQueries';
import { getResearchGroupsErrorMessage } from '@/modules/researchgroup/services/researchGroupService';
import {
  type ResearchGroupInvitation,
  type ResearchGroupSummary,
} from '@/modules/researchgroup/types/researchGroup';

type ResearchGroupsPageState = Readonly<{
  errorMessage: string;
  groups: ResearchGroupSummary[];
  invitations: ResearchGroupInvitation[];
  isLoading: boolean;
}>;

export function useResearchGroupsPage(): ResearchGroupsPageState {
  const groupsQuery = useResearchGroupsQuery();
  const { data: groups = [], isLoading } = groupsQuery;
  const { data: invitations = [] } = useResearchGroupInvitationsQuery();
  const errorMessage = useLoadErrorMessage(
    groupsQuery,
    getResearchGroupsErrorMessage,
    'research-groups-load-error',
  );

  return {
    errorMessage,
    groups,
    invitations,
    isLoading,
  };
}
