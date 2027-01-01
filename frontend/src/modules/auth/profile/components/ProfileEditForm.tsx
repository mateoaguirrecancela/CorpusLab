import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { DatePicker } from '@/components/common/DatePicker';
import { FormFieldControl } from '@/components/common/FormFieldControl';
import { buildCountryOptions } from '@/shared/constants/countries';
import { cn } from '@/shared/utils/cn';
import { getResolvedLanguage } from '@/app/config/i18n';
import { CountryCombobox } from '@/modules/auth/components/CountryCombobox';
import { PROFILE_ROW_CLASS_NAME } from '@/modules/auth/profile/constants';
import { type ProfileFormState } from '@/modules/auth/types/profile';
import { getProfileGenderOptions } from '@/modules/auth/profile/utils/profileOptions';

const FIELD_ROW_CLASS_NAME = cn(
  PROFILE_ROW_CLASS_NAME,
  '[&>[data-slot=field-error]]:col-start-2 [&>label]:text-muted-foreground',
);

type ProfileFieldChangeHandler = <K extends keyof ProfileFormState>(
  field: K,
  value: ProfileFormState[K],
) => void;

type ProfileEditFormProps = Readonly<{
  fieldErrors?: Partial<Record<keyof ProfileFormState, string>>;
  form: ProfileFormState;
  onFieldChange: ProfileFieldChangeHandler;
}>;

type ProfileInputFieldProps = Readonly<{
  field: keyof ProfileFormState;
  form: ProfileFormState;
  label: string;
  message?: string;
  onFieldChange: ProfileFieldChangeHandler;
}>;

function ProfileInputField({ field, form, label, message, onFieldChange }: ProfileInputFieldProps) {
  return (
    <FormFieldControl
      className={FIELD_ROW_CLASS_NAME}
      id={field}
      inputProps={{
        autoComplete: 'off',
      }}
      label={label}
      message={message}
      onValueChange={(value) => onFieldChange(field, value)}
      required
      value={form[field]}
    />
  );
}

export function ProfileEditForm({ fieldErrors = {}, form, onFieldChange }: ProfileEditFormProps) {
  const { i18n, t } = useTranslation();
  const language = getResolvedLanguage(i18n);
  const genderOptions = getProfileGenderOptions(t);
  const countryOptions = useMemo(() => buildCountryOptions(language), [language]);

  return (
    <div className="rounded-xl bg-card px-5 py-2 shadow-card">
      <ProfileInputField
        field="firstName"
        form={form}
        label={t('home.profile.firstName')}
        message={fieldErrors.firstName}
        onFieldChange={onFieldChange}
      />

      <ProfileInputField
        field="lastName"
        form={form}
        label={t('home.profile.lastName')}
        message={fieldErrors.lastName}
        onFieldChange={onFieldChange}
      />

      <FormFieldControl
        className={FIELD_ROW_CLASS_NAME}
        controlType="custom"
        id="birth"
        label={t('home.profile.birthDate')}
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
        className={FIELD_ROW_CLASS_NAME}
        controlType="select"
        id="gender"
        label={t('home.profile.gender')}
        message={fieldErrors.gender}
        onValueChange={(value) => onFieldChange('gender', value)}
        options={genderOptions}
        required
        value={form.gender}
      />

      <FormFieldControl
        className={FIELD_ROW_CLASS_NAME}
        controlType="custom"
        id="countryCode"
        label={t('home.profile.country')}
        message={fieldErrors.countryCode}
        renderControl={(controlProps) => (
          <CountryCombobox
            {...controlProps}
            options={countryOptions}
            placeholder={t('home.profile.searchCountry')}
            value={form.countryCode}
            onChange={(value) => onFieldChange('countryCode', value)}
          />
        )}
        required
      />

      <ProfileInputField
        field="city"
        form={form}
        label={t('home.profile.city')}
        message={fieldErrors.city}
        onFieldChange={onFieldChange}
      />
    </div>
  );
}
