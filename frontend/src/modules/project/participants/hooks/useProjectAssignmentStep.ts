import { useCallback, useMemo, useState } from 'react';
import { useProjectAssignmentContextQuery } from '@/modules/project/shared/hooks/useProjectQueries';
import { getProjectAssignmentContextErrorMessage } from '@/modules/project/shared/services/projectService';
import {
  type ProjectAssignableMember,
  type ProjectParticipantAssignment,
} from '@/modules/project/shared/types/project';
import {
  assignmentsByUserId,
  nextAssignmentByUserId,
  participantAssignmentsFromMembers,
  type AssignmentByUserId,
} from '@/modules/project/participants/utils/projectAssignmentUtils';
import { useLoadErrorMessage } from '@/shared/hooks/useLoadErrorMessage';

type UseProjectAssignmentStepParams = Readonly<{
  groupId: number;
  onCompleted: (participantAssignments: ProjectParticipantAssignment[]) => void | Promise<void>;
}>;

export type ProjectAssignmentStepState = Readonly<{
  assignmentByUserId: AssignmentByUserId;
  creatorUserId: number | null;
  errorMessage: string;
  handleAssign: () => Promise<void>;
  isLoading: boolean;
  members: ProjectAssignableMember[];
  toggleSelection: (userId: number) => void;
}>;

export function useProjectAssignmentStep({
  groupId,
  onCompleted,
}: UseProjectAssignmentStepParams): ProjectAssignmentStepState {
  const assignmentContextQuery = useProjectAssignmentContextQuery(groupId);
  const { data: assignmentContext, isLoading } = assignmentContextQuery;
  const errorMessage = useLoadErrorMessage(
    assignmentContextQuery,
    getProjectAssignmentContextErrorMessage,
    'project-assignment-context-load-error',
  );
  // By group, so that changing the group of the project does not carry its researchers over.
  const [assignmentsByGroupId, setAssignmentsByGroupId] = useState<
    Record<number, AssignmentByUserId>
  >({});
  const assignmentByUserId = assignmentsByGroupId[groupId];

  const creatorUserId = assignmentContext?.currentUserId ?? null;
  const members = useMemo(() => assignmentContext?.members ?? [], [assignmentContext?.members]);
  const defaultAssignmentByUserId = useMemo(
    () => assignmentsByUserId(assignmentContext?.defaultAssignments ?? []),
    [assignmentContext?.defaultAssignments],
  );
  const effectiveAssignmentByUserId = useMemo<AssignmentByUserId>(
    () => ({
      ...defaultAssignmentByUserId,
      ...assignmentByUserId,
    }),
    [assignmentByUserId, defaultAssignmentByUserId],
  );

  const participantAssignments = useMemo(
    () => participantAssignmentsFromMembers(members, effectiveAssignmentByUserId, creatorUserId),
    [creatorUserId, effectiveAssignmentByUserId, members],
  );

  const toggleSelection = useCallback(
    (userId: number) => {
      setAssignmentsByGroupId((previous) => ({
        ...previous,
        [groupId]: nextAssignmentByUserId(previous[groupId] ?? {}, userId, creatorUserId),
      }));
    },
    [creatorUserId, groupId],
  );

  const handleAssign = useCallback(async () => {
    await onCompleted(participantAssignments);
  }, [onCompleted, participantAssignments]);

  return {
    assignmentByUserId: effectiveAssignmentByUserId,
    creatorUserId,
    errorMessage,
    handleAssign,
    isLoading,
    members,
    toggleSelection,
  };
}
