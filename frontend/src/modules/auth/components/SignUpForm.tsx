import { type FormEventHandler, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { DatePicker } from '@/components/common/DatePicker';
import { FormFieldControl } from '@/components/common/FormFieldControl';
import { useToastMessages } from '@/shared/hooks/useToastMessages';
import { getResolvedLanguage } from '@/app/config/i18n';
import {
  AuthDivider,
  AuthLinkPrompt,
  AuthSubmitButton,
} from '@/modules/auth/components/AuthFormActions';
import { getCountryOptions, getGenderOptions } from '@/modules/auth/constants/signup';
import { OAuthButtons } from '@/modules/auth/components/OAuthButtons';
import { CountryCombobox } from '@/modules/auth/components/CountryCombobox';
import { type OAuthProvider } from '@/modules/auth/constants/session';
import { type RegisterFormState } from '@/modules/auth/types/signup';

type SignUpFormProps = {
  form: RegisterFormState;
  canSubmit: boolean;
  fieldErrors?: Partial<Record<keyof RegisterFormState, string>>;
  isSubmitting: boolean;
  errorMessage: string;
  successMessage: string;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onFieldChange: <K extends keyof RegisterFormState>(field: K, value: RegisterFormState[K]) => void;
  onOAuthClick: (provider: OAuthProvider) => void;
};

export function SignUpForm({
  form,
  canSubmit,
  fieldErrors = {},
  isSubmitting,
  errorMessage,
  successMessage,
  onSubmit,
  onFieldChange,
  onOAuthClick,
}: Readonly<SignUpFormProps>) {
  const { t, i18n } = useTranslation();
  const language = getResolvedLanguage(i18n);
  const genderOptions = getGenderOptions(t);
  const countryOptions = useMemo(() => getCountryOptions(language), [language]);

  useToastMessages({ errorMessage, successMessage });

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <FormFieldControl
          id="firstName"
          inputProps={{ autoComplete: 'given-name', name: 'firstName' }}
          label={t('auth.signup.firstName')}
          message={fieldErrors.firstName}
          onValueChange={(value) => onFieldChange('firstName', value)}
          required
          value={form.firstName}
        />
        <FormFieldControl
          id="lastName"
          inputProps={{ autoComplete: 'family-name', name: 'lastName' }}
          label={t('auth.signup.lastName')}
          message={fieldErrors.lastName}
          onValueChange={(value) => onFieldChange('lastName', value)}
          required
          value={form.lastName}
        />
      </div>

      <FormFieldControl
        id="email"
        inputProps={{ autoComplete: 'email' }}
        inputType="email"
        label={t('auth.signup.email')}
        message={fieldErrors.email}
        onValueChange={(value) => onFieldChange('email', value)}
        required
        value={form.email}
      />

      <FormFieldControl
        hidePasswordLabel={t('common.aria.hidePassword')}
        id="password"
        inputProps={{ autoComplete: 'new-password', minLength: 8 }}
        inputType="password"
        label={t('auth.signup.password')}
        message={fieldErrors.password}
        onValueChange={(value) => onFieldChange('password', value)}
        required
        showPasswordLabel={t('common.aria.showPassword')}
        value={form.password}
      />

      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <FormFieldControl
          controlType="custom"
          id="birth"
          label={t('auth.signup.dateOfBirth')}
          message={fieldErrors.birth}
          renderControl={(controlProps) => (
            <DatePicker
              {...controlProps}
              maxDate={new Date()}
              onValueChange={(value) => onFieldChange('birth', value)}
              value={form.birth}
            />
          )}
          required
        />
        <FormFieldControl
          controlType="select"
          id="gender"
          label={t('auth.signup.gender')}
          message={fieldErrors.gender}
          onValueChange={(value) => onFieldChange('gender', value as RegisterFormState['gender'])}
          options={genderOptions}
          required
          value={form.gender}
        />
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <FormFieldControl
          controlType="custom"
          id="countryCode"
          label={t('auth.signup.country')}
          message={fieldErrors.countryCode}
          renderControl={(controlProps) => (
            <CountryCombobox
              {...controlProps}
              options={countryOptions}
              placeholder={t('auth.signup.searchCountry')}
              value={form.countryCode}
              onChange={(value) => onFieldChange('countryCode', value)}
            />
          )}
          required
        />

        <FormFieldControl
          id="city"
          label={t('auth.signup.city')}
          message={fieldErrors.city}
          onValueChange={(value) => onFieldChange('city', value)}
          required
          value={form.city}
        />
      </div>

      <AuthSubmitButton
        canSubmit={canSubmit}
        idleLabel={t('auth.signup.submit')}
        isSubmitting={isSubmitting}
        submittingLabel={t('auth.signup.submitting')}
      />

      <AuthDivider label={t('auth.signup.orContinueWith')} />

      <OAuthButtons disabled={isSubmitting} onProviderClick={onOAuthClick} />

      <AuthLinkPrompt
        linkLabel={t('auth.signup.goToLogin')}
        message={t('auth.signup.alreadyInLab')}
        to="/auth/login"
      />
    </form>
  );
}
