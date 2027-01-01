import { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Copy } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { FormFieldControl } from '@/components/common/FormFieldControl';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { FIELD_BOX, FIELD_HEIGHT } from '@/components/ui/fieldStyles';
import { LoadingButton } from '@/components/common/LoadingButton';
import { useInviteResearchGroupMemberMutation } from '@/modules/researchgroup/hooks/useResearchGroupQueries';
import {
  createInviteResearchGroupMemberSchema,
  type InviteResearchGroupMemberFormValues,
} from '@/modules/researchgroup/schemas/researchGroupFormSchemas';
import { getInviteResearcherErrorMessage } from '@/modules/researchgroup/services/researchGroupService';
import {
  canSubmitInviteMember,
  DEFAULT_INVITE_MEMBER_FORM,
  DIRTY_VALIDATED_FIELD_OPTIONS,
  INVITABLE_ROLES,
  toInviteResearchGroupMemberPayload,
} from '@/modules/researchgroup/utils/researchGroupForm';
import { cn } from '@/shared/utils/cn';

type InviteResearchGroupMemberDialogProps = {
  /** The rest of the members can only share the code. */
  canInviteByEmail: boolean;
  groupId: number;
  invitationCode: string;
  trigger: React.ReactNode;
};

export function InviteResearchGroupMemberDialog({
  canInviteByEmail,
  groupId,
  invitationCode,
  trigger,
}: Readonly<InviteResearchGroupMemberDialogProps>) {
  const { t } = useTranslation();
  const inviteMutation = useInviteResearchGroupMemberMutation(groupId);
  const inviteSchema = useMemo(() => createInviteResearchGroupMemberSchema(t), [t]);
  const form = useForm<InviteResearchGroupMemberFormValues>({
    defaultValues: DEFAULT_INVITE_MEMBER_FORM,
    mode: 'onChange',
    resolver: zodResolver(inviteSchema),
  });
  const {
    control,
    formState: { errors, isValid, touchedFields },
    handleSubmit,
    reset,
    setValue,
  } = form;
  const [open, setOpen] = useState(false);
  const [hasCopiedCode, setHasCopiedCode] = useState(false);
  const email = useWatch({ control, name: 'email' });
  const role = useWatch({ control, name: 'role' });
  const isSaving = inviteMutation.isPending;
  const canSave = canSubmitInviteMember({
    email,
    isPending: isSaving,
    isValid,
    role,
  });

  const resetForm = () => {
    reset(DEFAULT_INVITE_MEMBER_FORM);
    setHasCopiedCode(false);
  };

  const handleCopyInvitationCode = async () => {
    if (!invitationCode) {
      return;
    }

    try {
      await navigator.clipboard.writeText(invitationCode);
      setHasCopiedCode(true);
      toast.success(t('researchGroup.detail.codeCopied'));
      window.setTimeout(() => {
        setHasCopiedCode(false);
      }, 1500);
    } catch {
      setHasCopiedCode(false);
      toast.error(t('researchGroup.detail.codeCopyFailed'));
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      resetForm();
    }
    setOpen(nextOpen);
  };

  const submitForm = async (values: InviteResearchGroupMemberFormValues) => {
    try {
      await inviteMutation.mutateAsync(toInviteResearchGroupMemberPayload(values));
      toast.success(t('researchGroup.invite.success'));
      reset(DEFAULT_INVITE_MEMBER_FORM);
    } catch (error) {
      toast.error(getInviteResearcherErrorMessage(error));
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={trigger as React.JSX.Element} />

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('researchGroup.invite.title')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <FormFieldControl
            controlType="custom"
            id="invite-member-code"
            label={t('researchGroup.detail.invitationCode')}
            renderControl={({ id }) => (
              <button
                aria-label={t('researchGroup.detail.copyCode')}
                className={cn(
                  FIELD_BOX,
                  FIELD_HEIGHT,
                  'flex items-center justify-between gap-1.5 bg-muted font-medium hover:bg-border',
                )}
                id={id}
                onClick={() => void handleCopyInvitationCode()}
                type="button"
              >
                <span className="truncate text-left">{invitationCode}</span>
                {hasCopiedCode ? (
                  <Check className="size-4 shrink-0" />
                ) : (
                  <Copy className="size-4 shrink-0" />
                )}
              </button>
            )}
          />

          {canInviteByEmail && (
            <>
              <Separator />

              <FormFieldControl
                id="invite-member-email"
                inputProps={{
                  autoFocus: true,
                  maxLength: 254,
                  // The error waits until the field is left, not to flag an email still being typed.
                  onBlur: () => {
                    if (email) {
                      setValue('email', email, { shouldTouch: true, shouldValidate: true });
                    }
                  },
                  required: true,
                }}
                inputType="email"
                label={t('researchGroup.invite.emailLabel')}
                message={touchedFields.email ? errors.email?.message : undefined}
                onValueChange={(nextEmail) =>
                  setValue('email', nextEmail, DIRTY_VALIDATED_FIELD_OPTIONS)
                }
                value={email}
              />

              <div className="space-y-2">
                <p className="text-sm font-medium">{t('researchGroup.invite.roleLabel')}</p>
                <SegmentedControl
                  className="flex w-full"
                  label={t('researchGroup.invite.roleLabel')}
                  onValueChange={(value) => setValue('role', value, DIRTY_VALIDATED_FIELD_OPTIONS)}
                  options={INVITABLE_ROLES.map((roleOption) => ({
                    label: t(`researchGroup.roles.${roleOption}`),
                    value: roleOption,
                  })).reverse()}
                  value={role}
                />
              </div>
            </>
          )}
        </div>

        {canInviteByEmail && (
          <DialogFooter className="sm:*:flex-1">
            <LoadingButton
              disabled={!canSave}
              isLoading={isSaving}
              loadingLabel={t('common.actions.saving')}
              onClick={() => void handleSubmit(submitForm)()}
            >
              {t('researchGroup.invite.submit')}
            </LoadingButton>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
