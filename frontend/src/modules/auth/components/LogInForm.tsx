import { type FormEventHandler } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { FormFieldControl } from '@/components/common/FormFieldControl';
import { useToastMessages } from '@/shared/hooks/useToastMessages';
import {
  AuthDivider,
  AuthLinkPrompt,
  AuthSubmitButton,
} from '@/modules/auth/components/AuthFormActions';
import { OAuthButtons } from '@/modules/auth/components/OAuthButtons';
import { type OAuthProvider } from '@/modules/auth/constants/session';
import { type LoginFormState } from '@/modules/auth/types/login';

type LogInFormProps = {
  form: LoginFormState;
  canSubmit: boolean;
  isSubmitting: boolean;
  errorMessage: string;
  successMessage: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onFieldChange: <K extends keyof LoginFormState>(field: K, value: LoginFormState[K]) => void;
  onOAuthClick: (provider: OAuthProvider) => void;
};

export function LogInForm({
  form,
  canSubmit,
  isSubmitting,
  errorMessage,
  successMessage,
  onSubmit,
  onFieldChange,
  onOAuthClick,
}: Readonly<LogInFormProps>) {
  const { t } = useTranslation();

  useToastMessages({ errorMessage, successMessage });

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <FormFieldControl
        id="email"
        inputProps={{ autoComplete: 'email' }}
        inputType="email"
        label={t('auth.login.email')}
        onValueChange={(value) => onFieldChange('email', value)}
        required
        value={form.email}
      />

      <div className="relative">
        <FormFieldControl
          hidePasswordLabel={t('common.aria.hidePassword')}
          id="password"
          inputProps={{ autoComplete: 'current-password', minLength: 8 }}
          inputType="password"
          label={t('auth.login.password')}
          onValueChange={(value) => onFieldChange('password', value)}
          required
          showPasswordLabel={t('common.aria.showPassword')}
          value={form.password}
        />

        <Link
          className="absolute top-0 right-0 text-sm leading-snug font-medium text-link outline-none hover:underline focus-visible:underline"
          to="/auth/forgot-password"
        >
          {t('auth.login.forgotPassword')}
        </Link>
      </div>

      <AuthSubmitButton
        canSubmit={canSubmit}
        idleLabel={t('auth.login.submit')}
        isSubmitting={isSubmitting}
        submittingLabel={t('auth.login.submitting')}
      />

      <AuthDivider label={t('auth.login.orContinueWith')} />

      <OAuthButtons disabled={isSubmitting} onProviderClick={onOAuthClick} />

      <AuthLinkPrompt
        linkLabel={t('auth.login.createAccount')}
        message={t('auth.login.newToLab')}
        to="/auth/signup"
      />
    </form>
  );
}
