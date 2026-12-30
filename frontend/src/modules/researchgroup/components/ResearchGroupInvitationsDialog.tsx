import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { JoinResearchGroupByCodeForm } from '@/modules/researchgroup/components/JoinResearchGroupByCodeForm';
import { ResearchGroupInvitationList } from '@/modules/researchgroup/components/ResearchGroupInvitationList';
import { useResearchGroupInvitationsDialog } from '@/modules/researchgroup/hooks/useResearchGroupInvitationsDialog';

type ResearchGroupInvitationsDialogProps = {
  trigger: React.ReactNode;
};

export function ResearchGroupInvitationsDialog({
  trigger,
}: Readonly<ResearchGroupInvitationsDialogProps>) {
  const { t } = useTranslation();
  const {
    acceptInvitation,
    canJoinByCode,
    declineInvitation,
    errorMessage,
    invitationCode,
    invitations,
    isAcceptingInvitation,
    isDecliningInvitation,
    isInvitationActionPending,
    isJoiningByCode,
    joinByCodeErrors,
    listStatus,
    onOpenChange,
    open,
    pendingInvitationId,
    setInvitationCode,
    submitJoinByCode,
  } = useResearchGroupInvitationsDialog();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger render={trigger as React.JSX.Element} />

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t('researchGroup.invitationsDialog.title')}</DialogTitle>
        </DialogHeader>

        <div className="min-w-0 space-y-5">
          <JoinResearchGroupByCodeForm
            canJoinByCode={canJoinByCode}
            errors={joinByCodeErrors}
            invitationCode={invitationCode}
            isJoiningByCode={isJoiningByCode}
            onInvitationCodeChange={setInvitationCode}
            onSubmit={submitJoinByCode}
          />

          <Separator />

          <section aria-label={t('researchGroup.invitationsDialog.myInvitations')}>
            <ResearchGroupInvitationList
              errorMessage={errorMessage}
              invitations={invitations}
              isAcceptingInvitation={isAcceptingInvitation}
              isDecliningInvitation={isDecliningInvitation}
              isInvitationActionPending={isInvitationActionPending}
              pendingInvitationId={pendingInvitationId}
              status={listStatus}
              onAcceptInvitation={(invitationId) => void acceptInvitation(invitationId)}
              onDeclineInvitation={(invitationId) => void declineInvitation(invitationId)}
            />
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
