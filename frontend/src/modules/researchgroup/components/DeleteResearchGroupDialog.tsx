import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ConfirmDestructiveDialog } from '@/components/common/ConfirmDestructiveDialog';
import { useDeleteResearchGroupMutation } from '@/modules/researchgroup/hooks/useResearchGroupQueries';
import { getDeleteGroupErrorMessage } from '@/modules/researchgroup/services/researchGroupService';

type DeleteResearchGroupDialogProps = Readonly<{
  groupId: number;
  groupName: string;
  onDeleted: () => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
}>;

export function DeleteResearchGroupDialog({
  groupId,
  groupName,
  onDeleted,
  onOpenChange,
  open,
}: DeleteResearchGroupDialogProps) {
  const { t } = useTranslation();
  const { isPending, mutateAsync } = useDeleteResearchGroupMutation(groupId);

  const deleteGroup = async () => {
    try {
      await mutateAsync();
      onOpenChange(false);
      toast.success(t('researchGroup.edit.deleteSuccess'));
      onDeleted();
    } catch (error) {
      toast.error(getDeleteGroupErrorMessage(error));
    }
  };

  return (
    <ConfirmDestructiveDialog
      confirmLabel={t('researchGroup.edit.delete')}
      confirmingLabel={t('researchGroup.edit.deleting')}
      description={t('researchGroup.edit.deleteConfirm', { groupName })}
      isConfirming={isPending}
      onConfirm={deleteGroup}
      onOpenChange={onOpenChange}
      open={open}
      title={t('researchGroup.edit.deleteTitle')}
    />
  );
}
