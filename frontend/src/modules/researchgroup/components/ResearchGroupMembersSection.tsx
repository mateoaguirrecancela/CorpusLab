import { MoreVertical, Plus, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
          size="icon-sm"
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
          <Avatar>
            <AvatarFallback>{getResearchGroupMemberInitials(member)}</AvatarFallback>
          </Avatar>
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

      <TableCell>{member.activeProjectsCount}</TableCell>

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
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-heading">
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

      <div className="overflow-hidden rounded-xl border bg-card">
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
