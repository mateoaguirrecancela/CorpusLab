import { useTranslation } from 'react-i18next';
import { FormFieldControl } from '@/components/common/FormFieldControl';
import { useToastMessages } from '@/shared/hooks/useToastMessages';
import { AuthSubmitButton } from '@/modules/auth/components/AuthFormActions';
import { useResetPasswordForm } from '@/modules/auth/hooks/useResetPasswordForm';

type ResetPasswordFormProps = {
  email: string;
  code: string;
  onCodeRejected: (errorMessage: string) => void;
};

export function ResetPasswordForm({
  email,
  code,
  onCodeRejected,
}: Readonly<ResetPasswordFormProps>) {
  const { t } = useTranslation();
  const { form, canSubmit, fieldErrors, isSubmitting, errorMessage, updateField, handleSubmit } =
    useResetPasswordForm({ email, code, onCodeRejected });

  useToastMessages({ errorMessage });

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <FormFieldControl
        hidePasswordLabel={t('common.aria.hidePassword')}
        id="newPassword"
        inputProps={{ autoComplete: 'new-password', autoFocus: true, minLength: 8 }}
        inputType="password"
        label={t('auth.resetPassword.newPassword')}
        message={fieldErrors.newPassword}
        onValueChange={(value) => updateField('newPassword', value)}
        required
        showPasswordLabel={t('common.aria.showPassword')}
        value={form.newPassword}
      />

      <FormFieldControl
        hidePasswordLabel={t('common.aria.hidePassword')}
        id="confirmPassword"
        inputProps={{ autoComplete: 'new-password', minLength: 8 }}
        inputType="password"
        label={t('auth.resetPassword.confirmPassword')}
        message={fieldErrors.confirmPassword}
        onValueChange={(value) => updateField('confirmPassword', value)}
        required
        showPasswordLabel={t('common.aria.showPassword')}
        value={form.confirmPassword}
      />

      <AuthSubmitButton
        canSubmit={canSubmit}
        idleLabel={t('auth.resetPassword.submit')}
        isSubmitting={isSubmitting}
        submittingLabel={t('auth.resetPassword.submitting')}
      />
    </form>
  );
}
