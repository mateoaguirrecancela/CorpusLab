import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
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

type UseProjectAssignmentStepParams = Readonly<{
  groupId: number;
  onCompleted: (participantAssignments: ProjectParticipantAssignment[]) => void | Promise<void>;
}>;

export type ProjectAssignmentStepState = Readonly<{
  assignmentByUserId: AssignmentByUserId;
  creatorUserId: number | null;
  handleAssign: () => Promise<void>;
  isError: boolean;
  isLoading: boolean;
  members: ProjectAssignableMember[];
  toggleSelection: (userId: number) => void;
}>;

export function useProjectAssignmentStep({
  groupId,
  onCompleted,
}: UseProjectAssignmentStepParams): ProjectAssignmentStepState {
  const {
    data: assignmentContext,
    isLoading,
    isError,
    error,
  } = useProjectAssignmentContextQuery(groupId);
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

  useEffect(() => {
    if (isError) {
      toast.error(getProjectAssignmentContextErrorMessage(error), {
        id: `project-assignment-context-${groupId}`,
      });
    }
  }, [error, groupId, isError]);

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
    handleAssign,
    isError,
    isLoading,
    members,
    toggleSelection,
  };
}
