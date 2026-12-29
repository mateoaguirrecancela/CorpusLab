import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RoleBadge } from '@/components/common/RoleBadge';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/common/EmptyState';
import { type ResearchGroupInvitation } from '@/modules/researchgroup/types/researchGroup';
import { type ResearchGroupInvitationListStatus } from '@/modules/researchgroup/utils/researchGroupInvitations';

type ResearchGroupInvitationListProps = Readonly<{
  invitations: ResearchGroupInvitation[];
  isAcceptingInvitation: boolean;
  isDecliningInvitation: boolean;
  isInvitationActionPending: boolean;
  pendingInvitationId: number | undefined;
  status: ResearchGroupInvitationListStatus;
  onAcceptInvitation: (invitationId: number) => void;
  onDeclineInvitation: (invitationId: number) => void;
}>;

type ResearchGroupInvitationCardProps = Readonly<{
  invitation: ResearchGroupInvitation;
  isAcceptingInvitation: boolean;
  isDecliningInvitation: boolean;
  isInvitationActionPending: boolean;
  pendingInvitationId: number | undefined;
  onAcceptInvitation: (invitationId: number) => void;
  onDeclineInvitation: (invitationId: number) => void;
}>;

function ResearchGroupInvitationsLoading() {
  const { t } = useTranslation();

  return (
    <EmptyState status="loading">
      {t('researchGroup.invitationsDialog.loadingInvitations')}
    </EmptyState>
  );
}

function ResearchGroupInvitationsEmpty() {
  const { t } = useTranslation();

  return <EmptyState>{t('researchGroup.invitationsDialog.noInvitations')}</EmptyState>;
}

function ResearchGroupInvitationCard({
  invitation,
  isAcceptingInvitation,
  isDecliningInvitation,
  isInvitationActionPending,
  pendingInvitationId,
  onAcceptInvitation,
  onDeclineInvitation,
}: ResearchGroupInvitationCardProps) {
  const { t } = useTranslation();
  const isCurrentInvitationPending = pendingInvitationId === invitation.id;

  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden
        className="grid size-9 shrink-0 place-items-center rounded-md bg-secondary text-[0.8125rem] font-semibold text-secondary-foreground"
      >
        {invitation.researchGroupName.trim().slice(0, 2)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{invitation.researchGroupName}</p>
        <p className="truncate text-[0.8125rem] text-muted-foreground">
          {invitation.inviterFullName}
        </p>
      </div>
      <RoleBadge label={t(`researchGroup.roles.${invitation.role}`)} />

      <div className="flex shrink-0 items-center gap-1.5">
        <Button
          aria-label={t('researchGroup.invitationsDialog.declineAria')}
          disabled={isInvitationActionPending}
          onClick={() => onDeclineInvitation(invitation.id)}
          size="icon"
          type="button"
          variant="outline"
        >
          {isDecliningInvitation && isCurrentInvitationPending ? <Spinner aria-hidden /> : <X />}
        </Button>

        <Button
          aria-label={t('researchGroup.invitationsDialog.acceptAria')}
          disabled={isInvitationActionPending}
          onClick={() => onAcceptInvitation(invitation.id)}
          size="icon"
          type="button"
        >
          {isAcceptingInvitation && isCurrentInvitationPending ? (
            <Spinner aria-hidden />
          ) : (
            <Check />
          )}
        </Button>
      </div>
    </div>
  );
}

export function ResearchGroupInvitationList({
  invitations,
  isAcceptingInvitation,
  isDecliningInvitation,
  isInvitationActionPending,
  pendingInvitationId,
  status,
  onAcceptInvitation,
  onDeclineInvitation,
}: ResearchGroupInvitationListProps) {
  if (status === 'loading') {
    return <ResearchGroupInvitationsLoading />;
  }

  if (status === 'empty') {
    return <ResearchGroupInvitationsEmpty />;
  }

  if (status === 'error') {
    return null;
  }

  return (
    <div className="space-y-3">
      {invitations.map((invitation) => (
        <ResearchGroupInvitationCard
          invitation={invitation}
          isAcceptingInvitation={isAcceptingInvitation}
          isDecliningInvitation={isDecliningInvitation}
          isInvitationActionPending={isInvitationActionPending}
          key={invitation.id}
          pendingInvitationId={pendingInvitationId}
          onAcceptInvitation={onAcceptInvitation}
          onDeclineInvitation={onDeclineInvitation}
        />
      ))}
    </div>
  );
}
