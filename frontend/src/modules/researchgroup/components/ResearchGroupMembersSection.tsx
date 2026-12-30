import { MoreVertical, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { EntityList, EntityRow } from '@/components/common/EntityList';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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

type ResearchGroupMemberActionsProps = Readonly<{
  groupId: number;
  member: ResearchGroupMember;
}>;

function ResearchGroupMemberActions({ groupId, member }: ResearchGroupMemberActionsProps) {
  const { t } = useTranslation();

  if (member.role === 'OWNER') {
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

export function ResearchGroupMembersSection({
  canManageResearchers,
  group,
}: ResearchGroupMembersSectionProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardContent>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-heading">
            {t('researchGroup.detail.researchers')}{' '}
            <span className="ml-2 font-normal text-muted-foreground">{group.totalMembers}</span>
          </h2>

          <InviteResearchGroupMemberDialog
            groupId={group.id}
            invitationCode={group.invitationCode}
            trigger={
              <Button type="button" variant="outline">
                <Plus className="size-4" />
                {t('researchGroup.detail.inviteMember')}
              </Button>
            }
          />
        </div>

        <EntityList>
          {group.members.map((member) => (
            <EntityRow
              description={member.email}
              key={member.userId}
              leading={
                <Avatar className="size-9">
                  <AvatarFallback>{getResearchGroupMemberInitials(member)}</AvatarFallback>
                </Avatar>
              }
              meta={t('researchGroup.detail.memberProjects', {
                count: member.activeProjectsCount,
              })}
              roleLabel={t(`researchGroup.roles.${member.role}`)}
              title={`${member.firstName} ${member.lastName}`}
              trailing={
                canManageResearchers ? (
                  <ResearchGroupMemberActions groupId={group.id} member={member} />
                ) : undefined
              }
            />
          ))}
        </EntityList>
      </CardContent>
    </Card>
  );
}
