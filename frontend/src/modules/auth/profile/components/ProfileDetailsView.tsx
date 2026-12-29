import { useTranslation } from 'react-i18next';
import { getCountryLabelByCode } from '@/shared/constants/countries';
import { getResolvedLanguage } from '@/app/config/i18n';
import { PROFILE_ROW_CLASS_NAME } from '@/modules/auth/profile/constants';
import { type ProfileResponse } from '@/modules/auth/types/profile';
import {
  formatProfileBirth,
  formatProfileGender,
  formatProfileValue,
} from '@/modules/auth/profile/utils/profileFormatters';

type ProfileRowProps = Readonly<{
  label: string;
  value: string;
}>;

function ProfileRow({ label, value }: ProfileRowProps) {
  return (
    <div className={PROFILE_ROW_CLASS_NAME}>
      <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
      <dd className="text-[0.9375rem] font-medium wrap-anywhere">{value}</dd>
    </div>
  );
}

type ProfileDetailsViewProps = Readonly<{
  profile: ProfileResponse;
}>;

export function ProfileDetailsView({ profile }: ProfileDetailsViewProps) {
  const { i18n, t } = useTranslation();
  const language = getResolvedLanguage(i18n);

  return (
    <dl className="rounded-xl bg-card px-5 py-2 shadow-card">
      <ProfileRow
        label={t('home.profile.firstName')}
        value={formatProfileValue(profile.firstName)}
      />
      <ProfileRow label={t('home.profile.lastName')} value={formatProfileValue(profile.lastName)} />
      <ProfileRow
        label={t('home.profile.birthDate')}
        value={formatProfileBirth(profile.birth, language)}
      />
      <ProfileRow label={t('home.profile.gender')} value={formatProfileGender(profile.gender, t)} />
      <ProfileRow
        label={t('home.profile.country')}
        value={getCountryLabelByCode(profile.countryCode, language)}
      />
      <ProfileRow label={t('home.profile.city')} value={formatProfileValue(profile.city)} />
    </dl>
  );
}
