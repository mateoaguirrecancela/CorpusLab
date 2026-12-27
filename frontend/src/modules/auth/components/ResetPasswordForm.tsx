import { Lock } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FormFieldControl } from '@/components/common/FormFieldControl';
import { useToastMessages } from '@/shared/hooks/useToastMessages';
import { AuthLinkPrompt, AuthSubmitButton } from '@/modules/auth/components/AuthFormActions';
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
    <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
      <FormFieldControl
        hidePasswordLabel={t('common.aria.hidePassword')}
        icon={<Lock className="size-4" />}
        id="newPassword"
        inputProps={{ autoFocus: true, minLength: 8, placeholder: '********' }}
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
        icon={<Lock className="size-4" />}
        id="confirmPassword"
        inputProps={{ minLength: 8, placeholder: '********' }}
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

      <AuthLinkPrompt
        linkLabel={t('auth.resetPassword.goToLogin')}
        message={t('auth.resetPassword.alreadyUpdated')}
        to="/auth/login"
      />
    </form>
  );
}
