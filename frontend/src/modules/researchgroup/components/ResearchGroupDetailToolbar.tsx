import { useState } from 'react';
import { FilePenLine, MoreVertical, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BackButton } from '@/components/common/BackButton';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useProfileQuery } from '@/modules/auth/hooks/useProfileQuery';
import { DeleteResearchGroupDialog } from '@/modules/researchgroup/components/DeleteResearchGroupDialog';
import { EditResearchGroupDialog } from '@/modules/researchgroup/components/EditResearchGroupDialog';
import { type ResearchGroupDetail } from '@/modules/researchgroup/types/researchGroup';
import { useBackDestination } from '@/shared/hooks/useBackDestination';

type ResearchGroupDetailToolbarProps = Readonly<{
  canManageResearchers: boolean;
  /** Missing while it loads or if it could not be loaded; only the way back is shown then. */
  group: ResearchGroupDetail | undefined;
  onDeleted: () => void;
}>;

export function ResearchGroupDetailToolbar({
  canManageResearchers,
  group,
  onDeleted,
}: ResearchGroupDetailToolbarProps) {
  const { t } = useTranslation();
  const backDestination = useBackDestination('/home/research-groups');
  const { data: profile } = useProfileQuery();
  const [openDialog, setOpenDialog] = useState<'delete' | 'edit' | null>(null);
  // Administrators can edit the group, but only its owner can delete it.
  const isOwner = group?.members.some(
    (member) => member.role === 'OWNER' && member.email === profile?.email,
  );

  return (
    <div className="flex items-center justify-between gap-3">
      <BackButton {...backDestination} />

      {canManageResearchers && group && (
        <>
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={t('researchGroup.detail.groupActions')}
              render={<Button size="icon" variant="outline" />}
            >
              <MoreVertical />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuItem onClick={() => setOpenDialog('edit')}>
                <FilePenLine />
                {t('researchGroup.detail.editGroup')}
              </DropdownMenuItem>

              {isOwner && (
                <DropdownMenuItem onClick={() => setOpenDialog('delete')} variant="destructive">
                  <Trash2 />
                  {t('researchGroup.edit.delete')}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <EditResearchGroupDialog
            groupId={group.id}
            initialDescription={group.description}
            initialName={group.name}
            onOpenChange={(open) => setOpenDialog(open ? 'edit' : null)}
            open={openDialog === 'edit'}
          />

          <DeleteResearchGroupDialog
            groupId={group.id}
            groupName={group.name}
            onDeleted={onDeleted}
            onOpenChange={(open) => setOpenDialog(open ? 'delete' : null)}
            open={openDialog === 'delete'}
          />
        </>
      )}
    </div>
  );
}
