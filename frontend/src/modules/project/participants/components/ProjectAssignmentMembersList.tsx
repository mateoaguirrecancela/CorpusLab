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
  type AssignmentByUserId,
} from '@/modules/project/participants/utils/projectAssignmentUtils';
import { getUserInitials } from '@/shared/utils/user';

type ProjectAssignmentMembersListProps = Readonly<{
  assignmentByUserId: AssignmentByUserId;
  creatorUserId: number | null;
  errorMessage: string;
  isLoading: boolean;
  members: ProjectAssignableMember[];
  onToggleSelection: (userId: number) => void;
}>;

function membersSelectionCardClassName(
  group: ProjectParticipantAssignmentGroup | undefined,
): string {
  if (group === 'GROUP_A') {
    return 'bg-secondary ring-2 ring-link ring-inset';
  }

  if (group === 'GROUP_B') {
    return 'bg-success/10 ring-2 ring-success ring-inset';
  }

  return 'bg-card shadow-outline hover:bg-muted';
}

export function ProjectAssignmentMembersList({
  assignmentByUserId,
  creatorUserId,
  errorMessage,
  isLoading,
  members,
  onToggleSelection,
}: ProjectAssignmentMembersListProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return <EmptyState status="loading">{t('project.create.loadingMembers')}</EmptyState>;
  }

  if (errorMessage.length > 0) {
    return <EmptyState status="error">{errorMessage}</EmptyState>;
  }

  if (members.length === 0) {
    return <EmptyState>{t('project.create.noAssignableMembers')}</EmptyState>;
  }

  return (
    <div className="grid gap-2 sm:grid-cols-2">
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
              'cursor-pointer rounded-lg p-3 text-left transition-colors outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring/50',
              membersSelectionCardClassName(group),
            )}
            key={member.userId}
            onClick={() => onToggleSelection(member.userId)}
            type="button"
          >
            <div className="flex items-center gap-3">
              <Avatar className="size-9 bg-card">
                <AvatarFallback>{getUserInitials(member)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{memberName}</p>
                <p className="truncate text-xs text-muted-foreground">{member.email}</p>
              </div>
              {group ? (
                <Badge className={group === 'GROUP_B' ? 'bg-success text-card' : undefined}>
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
