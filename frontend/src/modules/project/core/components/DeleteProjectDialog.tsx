import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ConfirmDestructiveDialog } from '@/components/common/ConfirmDestructiveDialog';
import { useDeleteProjectMutation } from '@/modules/project/shared/hooks/useProjectQueries';
import { getDeleteProjectErrorMessage } from '@/modules/project/shared/services/projectService';

type DeleteProjectDialogProps = Readonly<{
  groupId: number;
  onDeleted: () => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  projectId: number;
  projectName: string;
}>;

export function DeleteProjectDialog({
  groupId,
  onDeleted,
  onOpenChange,
  open,
  projectId,
  projectName,
}: DeleteProjectDialogProps) {
  const { t } = useTranslation();
  const { isPending, mutateAsync } = useDeleteProjectMutation();

  const deleteProject = async () => {
    try {
      await mutateAsync({ groupId, projectId });
      onOpenChange(false);
      toast.success(t('project.edit.deleteSuccess'));
      onDeleted();
    } catch (error) {
      toast.error(getDeleteProjectErrorMessage(error));
    }
  };

  return (
    <ConfirmDestructiveDialog
      confirmLabel={t('project.edit.delete')}
      confirmingLabel={t('project.edit.deleting')}
      description={t('project.edit.deleteConfirm', { projectName })}
      isConfirming={isPending}
      onConfirm={deleteProject}
      onOpenChange={onOpenChange}
      open={open}
      title={t('project.edit.deleteTitle')}
    />
  );
}
