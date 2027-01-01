import { useState } from 'react';
import { ShieldCheck, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ConfirmDestructiveDialog } from '@/components/common/ConfirmDestructiveDialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Spinner } from '@/components/ui/spinner';
import {
  useRemoveResearchGroupMemberMutation,
  useUpdateResearchGroupMemberRoleMutation,
} from '@/modules/researchgroup/hooks/useResearchGroupQueries';
import {
  getRemoveMemberErrorMessage,
  getUpdateMemberRoleErrorMessage,
} from '@/modules/researchgroup/services/researchGroupService';
import {
  type InvitableResearchGroupMemberRole,
  type ResearchGroupMember,
} from '@/modules/researchgroup/types/researchGroup';

type ManageResearchGroupMemberDialogProps = {
  groupId: number;
  member: ResearchGroupMember;
  trigger: React.JSX.Element;
};

export function ManageResearchGroupMemberDialog({
  groupId,
  member,
  trigger,
}: Readonly<ManageResearchGroupMemberDialogProps>) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [confirmRemoveOpen, setConfirmRemoveOpen] = useState(false);

  const updateRoleMutation = useUpdateResearchGroupMemberRoleMutation(groupId);
  const removeMemberMutation = useRemoveResearchGroupMemberMutation(groupId);

  const isUpdatingRole = updateRoleMutation.isPending;
  const isRemovingMember = removeMemberMutation.isPending;

  const isBusy = isUpdatingRole || isRemovingMember;
  const targetRole: InvitableResearchGroupMemberRole =
    member.role === 'ADMIN' ? 'ANNOTATOR' : 'ADMIN';

  const handleUpdateRole = async (nextRole: InvitableResearchGroupMemberRole) => {
    if (isBusy || member.role === nextRole) {
      return;
    }

    try {
      await updateRoleMutation.mutateAsync({
        memberUserId: member.userId,
        role: nextRole,
      });
      setOpen(false);
      toast.success(t('researchGroup.detail.manage.updateSuccess'));
    } catch (error) {
      toast.error(getUpdateMemberRoleErrorMessage(error));
    }
  };

  const handleRemoveMember = async () => {
    if (isBusy) {
      return;
    }

    try {
      await removeMemberMutation.mutateAsync(member.userId);
      setConfirmRemoveOpen(false);
      setOpen(false);
      toast.success(t('researchGroup.detail.manage.removeSuccess'));
    } catch (error) {
      toast.error(getRemoveMemberErrorMessage(error));
    }
  };

  return (
    <>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger render={trigger} />

        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuItem
            closeOnClick={false}
            disabled={isBusy}
            onClick={() => void handleUpdateRole(targetRole)}
          >
            {isUpdatingRole ? <Spinner aria-hidden /> : <ShieldCheck />}
            {t('researchGroup.detail.manage.setRole', {
              role: t(`researchGroup.roles.${targetRole}`),
            })}
          </DropdownMenuItem>

          <DropdownMenuItem
            disabled={isBusy}
            onClick={() => setConfirmRemoveOpen(true)}
            variant="destructive"
          >
            <Trash2 />
            {t('researchGroup.detail.manage.remove')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDestructiveDialog
        confirmLabel={t('researchGroup.detail.manage.remove')}
        confirmingLabel={t('researchGroup.detail.manage.removing')}
        description={t('researchGroup.detail.manage.confirmRemove', {
          name: `${member.firstName} ${member.lastName}`,
        })}
        isConfirming={isRemovingMember}
        onConfirm={handleRemoveMember}
        onOpenChange={setConfirmRemoveOpen}
        open={confirmRemoveOpen}
        title={t('researchGroup.detail.manage.confirmRemoveTitle')}
      />
    </>
  );
}
