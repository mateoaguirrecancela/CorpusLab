import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { useTranslation } from 'react-i18next';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { useToastMessages } from '@/shared/hooks/useToastMessages';
import { AuthSubmitButton } from '@/modules/auth/components/AuthFormActions';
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
    <form className="space-y-4" onSubmit={handleSubmit}>
      <p className="-mt-2 text-sm text-muted-foreground">
        {t('auth.resetPassword.codeSent')}{' '}
        <strong className="font-semibold wrap-anywhere text-foreground">{email}</strong>.
      </p>

      <div>
        <label className="sr-only" htmlFor="code">
          {t('auth.resetPassword.code')} *
        </label>
        <InputOTP
          aria-invalid={false}
          autoComplete="one-time-code"
          autoFocus
          id="code"
          maxLength={PASSWORD_RESET_CODE_LENGTH}
          onChange={(value) => updateField('code', value)}
          pasteTransformer={(pasted) => pasted.replaceAll(/\D/g, '')}
          pattern={REGEXP_ONLY_DIGITS}
          value={form.code}
        >
          <InputOTPGroup className="w-full">
            {Array.from({ length: PASSWORD_RESET_CODE_LENGTH }, (_, index) => (
              <InputOTPSlot index={index} key={index} />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </div>

      <AuthSubmitButton
        canSubmit={canSubmit}
        idleLabel={t('auth.resetPassword.verify')}
        isSubmitting={isSubmitting}
        submittingLabel={t('auth.resetPassword.verifying')}
      />

      <p className="pt-2 text-center text-sm text-muted-foreground">
        {t('auth.resetPassword.codeNotReceived')}{' '}
        <button
          className="cursor-pointer font-medium text-link outline-none hover:underline focus-visible:underline disabled:cursor-default disabled:text-muted-foreground disabled:no-underline"
          disabled={isResending || isSubmitting || resendCooldown > 0}
          onClick={handleResend}
          type="button"
        >
          {resendLabel}
        </button>
      </p>
    </form>
  );
}
