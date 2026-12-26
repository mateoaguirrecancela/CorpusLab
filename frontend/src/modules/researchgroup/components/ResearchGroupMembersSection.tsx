import { MoreVertical, Plus, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RoleBadge } from '@/components/common/RoleBadge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { InviteResearchGroupMemberDialog } from '@/modules/researchgroup/components/InviteResearchGroupMemberDialog';
import { ManageResearchGroupMemberDialog } from '@/modules/researchgroup/components/ManageResearchGroupMemberDialog';
import {
  type ResearchGroupDetail,
  type ResearchGroupMember,
} from '@/modules/researchgroup/types/researchGroup';
import { getResearchGroupMemberInitials } from '@/modules/researchgroup/utils/researchGroupUtils';

type ResearchGroupMembersSectionProps = Readonly<{
  canManageResearchers: boolean;
  group: ResearchGroupDetail;
}>;

type ResearchGroupMemberRowProps = Readonly<{
  canManageResearchers: boolean;
  groupId: number;
  member: ResearchGroupMember;
}>;

function ResearchGroupMemberActions({
  canManageResearchers,
  groupId,
  member,
}: ResearchGroupMemberRowProps) {
  const { t } = useTranslation();

  if (!canManageResearchers || member.role === 'OWNER') {
    return null;
  }

  return (
    <ManageResearchGroupMemberDialog
      groupId={groupId}
      member={member}
      trigger={
        <Button
          aria-label={t('researchGroup.detail.memberActions')}
          size="icon"
          type="button"
          variant="ghost"
        >
          <MoreVertical className="size-4" />
        </Button>
      }
    />
  );
}

function ResearchGroupMemberRow({
  canManageResearchers,
  groupId,
  member,
}: ResearchGroupMemberRowProps) {
  const { t } = useTranslation();

  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-full bg-accent text-xs font-bold text-primary">
            {getResearchGroupMemberInitials(member)}
          </div>
          <div>
            <p className="text-sm font-semibold text-primary">
              {member.firstName} {member.lastName}
            </p>
            <p className="text-xs text-muted-foreground">{member.email}</p>
          </div>
        </div>
      </TableCell>

      <TableCell>
        <RoleBadge label={t(`researchGroup.roles.${member.role}`)} role={member.role} />
      </TableCell>

      <TableCell variant="numeric">{member.activeProjectsCount}</TableCell>

      <TableCell className="text-right">
        <ResearchGroupMemberActions
          canManageResearchers={canManageResearchers}
          groupId={groupId}
          member={member}
        />
      </TableCell>
    </TableRow>
  );
}

export function ResearchGroupMembersSection({
  canManageResearchers,
  group,
}: ResearchGroupMembersSectionProps) {
  const { t } = useTranslation();

  return (
    <section>
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="inline-flex items-center gap-4 text-3xl font-black tracking-tight text-primary">
          <Users className="size-7" />
          {t('researchGroup.detail.researchers')}
        </h2>

        <InviteResearchGroupMemberDialog
          groupId={group.id}
          invitationCode={group.invitationCode}
          trigger={
            <Button type="button">
              <Plus className="size-4" />
              {t('researchGroup.detail.inviteMember')}
            </Button>
          }
        />
      </div>

      <div className="rounded-md border border-border bg-surface-base">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('researchGroup.detail.columns.name')}</TableHead>
              <TableHead>{t('researchGroup.detail.columns.role')}</TableHead>
              <TableHead>{t('researchGroup.detail.columns.projects')}</TableHead>
              <TableHead className="text-right">
                {t('researchGroup.detail.columns.action')}
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {group.members.map((member) => (
              <ResearchGroupMemberRow
                canManageResearchers={canManageResearchers}
                groupId={group.id}
                key={member.userId}
                member={member}
              />
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}
