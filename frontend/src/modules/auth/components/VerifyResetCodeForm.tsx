import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { KeyRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FormFieldControl } from '@/components/common/FormFieldControl';
import { Button } from '@/components/ui/button';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { useToastMessages } from '@/shared/hooks/useToastMessages';
import { AuthLinkPrompt, AuthSubmitButton } from '@/modules/auth/components/AuthFormActions';
import { PASSWORD_RESET_CODE_LENGTH } from '@/modules/auth/constants/resetPassword';
import { useVerifyResetCodeForm } from '@/modules/auth/hooks/useVerifyResetCodeForm';

type VerifyResetCodeFormProps = {
  email: string;
  initialErrorMessage: string;
  onVerified: (code: string) => void;
};

export function VerifyResetCodeForm(props: Readonly<VerifyResetCodeFormProps>) {
  const { email } = props;
  const { t } = useTranslation();
  const {
    form,
    canSubmit,
    fieldErrors,
    isSubmitting,
    isResending,
    resendCooldown,
    errorMessage,
    successMessage,
    updateField,
    handleSubmit,
    handleResend,
  } = useVerifyResetCodeForm(props);

  useToastMessages({ errorMessage, errorToastId: 'reset-code-error', successMessage });

  let resendLabel = t('auth.resetPassword.resend');
  if (isResending) {
    resendLabel = t('auth.resetPassword.resending');
  } else if (resendCooldown > 0) {
    resendLabel = t('auth.resetPassword.resendIn', { seconds: resendCooldown });
  }

  return (
    <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
      <p className="text-sm text-muted-foreground">{t('auth.resetPassword.codeSent', { email })}</p>

      <div className="space-y-1.5">
        <FormFieldControl
          controlType="custom"
          icon={<KeyRound className="size-3.5" />}
          id="code"
          label={t('auth.resetPassword.code')}
          message={fieldErrors.code}
          renderControl={({ id }) => (
            <InputOTP
              aria-invalid={Boolean(fieldErrors.code)}
              autoFocus
              autoComplete="one-time-code"
              id={id}
              maxLength={PASSWORD_RESET_CODE_LENGTH}
              onChange={(value) => updateField('code', value)}
              pasteTransformer={(pasted) => pasted.replaceAll(/\D/g, '')}
              pattern={REGEXP_ONLY_DIGITS}
              value={form.code}
            >
              <InputOTPGroup className="w-full">
                {Array.from({ length: PASSWORD_RESET_CODE_LENGTH }, (_, index) => (
                  <InputOTPSlot
                    aria-invalid={Boolean(fieldErrors.code)}
                    className="h-11 flex-1 text-base"
                    index={index}
                    key={index}
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
          )}
        />

        <div className="flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
          <span>{t('auth.resetPassword.codeNotReceived')}</span>
          <Button
            className="text-xs"
            disabled={isResending || isSubmitting || resendCooldown > 0}
            onClick={handleResend}
            size="text"
            type="button"
            variant="link"
          >
            {resendLabel}
          </Button>
        </div>
      </div>

      <AuthSubmitButton
        canSubmit={canSubmit}
        idleLabel={t('auth.resetPassword.verify')}
        isSubmitting={isSubmitting}
        submittingLabel={t('auth.resetPassword.verifying')}
      />

      <AuthLinkPrompt
        linkLabel={t('auth.forgotPassword.backToLogin')}
        message={t('auth.forgotPassword.remembered')}
        to="/auth/login"
      />
    </form>
  );
}
