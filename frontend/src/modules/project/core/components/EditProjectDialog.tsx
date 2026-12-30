import { type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FormFieldControl } from '@/components/common/FormFieldControl';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { LoadingButton } from '@/components/common/LoadingButton';
import { ProjectAssignmentMembersList } from '@/modules/project/participants/components/ProjectAssignmentMembersList';
import { useEditProjectDialog } from '@/modules/project/core/hooks/useEditProjectDialog';
import { type ProjectParticipantAssignment } from '@/modules/project/shared/types/project';

type EditProjectDialogProps = Readonly<{
  groupId: number;
  projectId: number;
  initialName: string;
  initialDescription: string | null;
  initialParticipantAssignments: ProjectParticipantAssignment[];
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}>;

export function EditProjectDialog({
  groupId,
  projectId,
  initialName,
  initialDescription,
  initialParticipantAssignments,
  trigger,
  open: controlledOpen,
  onOpenChange,
}: EditProjectDialogProps) {
  const { t } = useTranslation();
  const {
    assignmentByUserId,
    canSave,
    creatorUserId,
    description,
    errors,
    handleOpenChange,
    handleUpdateProject,
    isLoadingMembers,
    isUpdating,
    members,
    membersErrorMessage,
    name,
    open,
    setDescription,
    setName,
    toggleSelection,
  } = useEditProjectDialog({
    controlledOpen,
    groupId,
    initialDescription,
    initialName,
    initialParticipantAssignments,
    onOpenChange,
    projectId,
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {trigger ? <DialogTrigger render={trigger as ReactElement} /> : undefined}

      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t('project.edit.title')}</DialogTitle>
        </DialogHeader>

        <div className="-mx-(--dialog-spacing) max-h-[65dvh] space-y-4 overflow-y-auto px-(--dialog-spacing) py-1">
          <FormFieldControl
            id="edit-project-name"
            inputProps={{
              autoFocus: true,
              maxLength: 256,
              required: true,
            }}
            label={t('project.edit.nameLabel')}
            message={errors.name?.message}
            onValueChange={setName}
            required
            value={name}
          />

          <FormFieldControl
            controlType="textarea"
            id="edit-project-description"
            optional
            label={t('project.edit.descriptionLabel')}
            message={errors.description?.message}
            onValueChange={setDescription}
            textareaProps={{
              maxLength: 2048,
            }}
            value={description}
          />

          <div className="space-y-3">
            <p className="text-sm font-medium">{t('project.edit.participantsLabel')}</p>

            <ProjectAssignmentMembersList
              assignmentByUserId={assignmentByUserId}
              creatorUserId={creatorUserId}
              errorMessage={membersErrorMessage}
              isLoading={isLoadingMembers}
              members={members}
              onToggleSelection={toggleSelection}
            />
          </div>
        </div>

        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            {t('common.actions.cancel')}
          </DialogClose>
          <LoadingButton
            disabled={!canSave}
            onClick={() => void handleUpdateProject()}
            isLoading={isUpdating}
            loadingLabel={t('common.actions.saving')}
          >
            {t('project.edit.submit')}
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
