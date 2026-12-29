import { useTranslation } from 'react-i18next';
import { ProjectCreateStepLayout } from '@/modules/project/setup/components/ProjectCreateStepLayout';
import { ProjectAssignmentMembersList } from '@/modules/project/participants/components/ProjectAssignmentMembersList';
import { useProjectAssignmentStep } from '@/modules/project/participants/hooks/useProjectAssignmentStep';
import { type ProjectParticipantAssignment } from '@/modules/project/shared/types/project';

type ProjectAssignmentStepProps = Readonly<{
  groupId: number;
  isSubmitting?: boolean;
  onBack: () => void;
  onCompleted: (participantAssignments: ProjectParticipantAssignment[]) => void | Promise<void>;
}>;

export function ProjectAssignmentStep({
  groupId,
  isSubmitting = false,
  onBack,
  onCompleted,
}: ProjectAssignmentStepProps) {
  const { t } = useTranslation();
  const {
    assignmentByUserId,
    creatorUserId,
    handleAssign,
    isError,
    isLoading,
    members,
    toggleSelection,
  } = useProjectAssignmentStep({ groupId, onCompleted });

  return (
    <ProjectCreateStepLayout
      canContinue={!isLoading && !isError}
      continueLabel={t('project.create.finishCreateProject')}
      isSaving={isSubmitting}
      onBack={onBack}
      onContinue={() => void handleAssign()}
      savingLabel={t('project.create.finishingCreateProject')}
      title={t('project.create.steps.assignment')}
    >
      <ProjectAssignmentMembersList
        assignmentByUserId={assignmentByUserId}
        creatorUserId={creatorUserId}
        isLoading={isLoading}
        members={members}
        onToggleSelection={toggleSelection}
      />
    </ProjectCreateStepLayout>
  );
}
