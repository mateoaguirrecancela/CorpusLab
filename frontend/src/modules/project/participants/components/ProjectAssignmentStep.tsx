import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/common/LoadingButton';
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
    <div className="mt-8 space-y-3">
      <p className="text-label">{t('project.create.steps.assignment')} *</p>

      <ProjectAssignmentMembersList
        assignmentByUserId={assignmentByUserId}
        creatorUserId={creatorUserId}
        isLoading={isLoading}
        members={members}
        onToggleSelection={toggleSelection}
      />

      <div className="flex justify-end gap-3">
        <Button onClick={onBack} type="button" variant="outline">
          {t('project.create.previousStepSimple')}
        </Button>
        <LoadingButton
          disabled={isSubmitting || isLoading || isError}
          onClick={() => void handleAssign()}
          isLoading={isSubmitting}
          loadingLabel={t('project.create.finishingCreateProject')}
        >
          {t('project.create.finishCreateProject')}
        </LoadingButton>
      </div>
    </div>
  );
}
