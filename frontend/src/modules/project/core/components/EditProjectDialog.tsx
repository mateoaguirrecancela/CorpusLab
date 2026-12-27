import { type ReactElement, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmDestructiveDialog } from '@/components/common/ConfirmDestructiveDialog';
import { FormFieldControl } from '@/components/common/FormFieldControl';
import { Button } from '@/components/ui/button';
import {
  Dialog,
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
  showDeleteButton?: boolean;
  onDeleted?: () => void;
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
  showDeleteButton = false,
  onDeleted,
  open: controlledOpen,
  onOpenChange,
}: EditProjectDialogProps) {
  const { t } = useTranslation();
  const {
    assignmentByUserId,
    canSave,
    confirmDeleteOpen,
    creatorUserId,
    description,
    errors,
    handleDeleteProject,
    handleDeleteRequest,
    handleOpenChange,
    handleUpdateProject,
    isBusy,
    isDeleting,
    isLoadingMembers,
    isUpdating,
    members,
    name,
    open,
    setConfirmDeleteOpen,
    setDescription,
    setName,
    toggleSelection,
  } = useEditProjectDialog({
    controlledOpen,
    groupId,
    initialDescription,
    initialName,
    initialParticipantAssignments,
    onDeleted,
    onOpenChange,
    projectId,
  });

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        {trigger ? <DialogTrigger render={trigger as ReactElement} /> : undefined}

        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('project.edit.title')}</DialogTitle>
          </DialogHeader>

          <div className="-mx-(--dialog-spacing) max-h-[65dvh] space-y-4 overflow-y-auto px-(--dialog-spacing) py-1">
            <FormFieldControl
              id="edit-project-name"
              inputProps={{
                autoFocus: true,
                maxLength: 256,
                placeholder: t('project.edit.namePlaceholder'),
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
              label={t('project.edit.descriptionLabel')}
              message={errors.description?.message}
              onValueChange={setDescription}
              textareaProps={{
                maxLength: 2048,
                placeholder: t('project.edit.descriptionPlaceholder'),
              }}
              value={description}
            />

            <div className="space-y-3">
              <p className="text-label">{t('project.edit.participantsLabel')}</p>

              <ProjectAssignmentMembersList
                assignmentByUserId={assignmentByUserId}
                creatorUserId={creatorUserId}
                isLoading={isLoadingMembers}
                members={members}
                onToggleSelection={toggleSelection}
              />
            </div>
          </div>

          <DialogFooter>
            {showDeleteButton ? (
              <Button
                disabled={isBusy}
                onClick={handleDeleteRequest}
                type="button"
                variant="destructive"
              >
                {t('project.edit.delete')}
              </Button>
            ) : undefined}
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

      <ConfirmDestructiveDialog
        confirmLabel={t('project.edit.delete')}
        confirmingLabel={t('project.edit.deleting')}
        description={t('project.edit.deleteConfirm', { projectName: name.trim() || initialName })}
        isConfirming={isDeleting}
        onConfirm={handleDeleteProject}
        onOpenChange={setConfirmDeleteOpen}
        open={confirmDeleteOpen}
        title={t('project.edit.deleteTitle')}
      />
    </>
  );
}
