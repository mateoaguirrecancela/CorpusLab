import { useTranslation } from 'react-i18next';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { EmptyState } from '@/components/common/EmptyState';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/shared/utils/cn';
import {
  type ProjectAssignableMember,
  type ProjectParticipantAssignmentGroup,
} from '@/modules/project/shared/types/project';
import {
  assignmentGroupForUser,
  memberInitials,
  type AssignmentByUserId,
} from '@/modules/project/participants/utils/projectAssignmentUtils';

type ProjectAssignmentMembersListProps = Readonly<{
  assignmentByUserId: AssignmentByUserId;
  creatorUserId: number | null;
  isLoading: boolean;
  members: ProjectAssignableMember[];
  onToggleSelection: (userId: number) => void;
}>;

function membersSelectionCardClassName(
  group: ProjectParticipantAssignmentGroup | undefined,
): string {
  if (group === 'GROUP_A') {
    return 'border-primary bg-primary/5 ring-2 ring-primary/20';
  }

  if (group === 'GROUP_B') {
    return 'border-sky-500/70 bg-sky-50 ring-2 ring-sky-500/20 dark:bg-sky-400/10';
  }

  return 'hover:bg-muted/50';
}

export function ProjectAssignmentMembersList({
  assignmentByUserId,
  creatorUserId,
  isLoading,
  members,
  onToggleSelection,
}: ProjectAssignmentMembersListProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return <EmptyState status="loading">{t('project.create.loadingMembers')}</EmptyState>;
  }

  if (members.length === 0) {
    return <EmptyState>{t('project.create.noAssignableMembers')}</EmptyState>;
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {members.map((member) => {
        const group = assignmentGroupForUser(assignmentByUserId, member.userId, creatorUserId);
        const memberName = `${member.firstName} ${member.lastName}`;

        return (
          <button
            aria-label={t('project.create.assignmentCycleLabel', {
              name: memberName,
              state: group
                ? t(`project.create.assignmentGroups.${group}`)
                : t('project.create.assignmentGroups.unassigned'),
            })}
            className={cn(
              'rounded-lg border p-3 text-left transition-colors',
              membersSelectionCardClassName(group),
            )}
            key={member.userId}
            onClick={() => onToggleSelection(member.userId)}
            type="button"
          >
            <div className="flex items-center gap-3">
              <Avatar size="lg">
                <AvatarFallback>{memberInitials(member.firstName, member.lastName)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-primary">{memberName}</p>
                <p className="truncate text-xs text-muted-foreground">{member.email}</p>
              </div>
              {group ? (
                <Badge variant={group === 'GROUP_A' ? 'default' : 'info'}>
                  {t(`project.create.assignmentGroups.${group}`)}
                </Badge>
              ) : null}
            </div>
          </button>
        );
      })}
    </div>
  );
}
