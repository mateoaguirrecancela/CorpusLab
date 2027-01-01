import { useTranslation } from 'react-i18next';
import { ProjectCreateStepLayout } from '@/modules/project/setup/components/ProjectCreateStepLayout';
import { ProjectAssignmentMembersList } from '@/modules/project/participants/components/ProjectAssignmentMembersList';
import { type ProjectAssignmentStepState } from '@/modules/project/participants/hooks/useProjectAssignmentStep';

type ProjectAssignmentStepProps = Readonly<{
  assignment: ProjectAssignmentStepState;
  isSubmitting?: boolean;
  onBack: () => void;
}>;

export function ProjectAssignmentStep({
  assignment,
  isSubmitting = false,
  onBack,
}: ProjectAssignmentStepProps) {
  const { t } = useTranslation();
  const {
    assignmentByUserId,
    creatorUserId,
    errorMessage,
    handleAssign,
    isLoading,
    members,
    toggleSelection,
  } = assignment;

  return (
    <ProjectCreateStepLayout
      canContinue={!isLoading && errorMessage.length === 0}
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
        errorMessage={errorMessage}
        isLoading={isLoading}
        members={members}
        onToggleSelection={toggleSelection}
      />
    </ProjectCreateStepLayout>
  );
}
