import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { ProfileDetailsView } from '@/modules/auth/profile/components/ProfileDetailsView';
import { ProfileEditForm } from '@/modules/auth/profile/components/ProfileEditForm';
import { ProfileUserCard } from '@/modules/auth/profile/components/ProfileUserCard';
import { ThemeToggle } from '@/modules/auth/profile/components/ThemeToggle';
import { useProfilePage } from '@/modules/auth/profile/hooks/useProfilePage';
import { type ProfileFormState, type ProfileResponse } from '@/modules/auth/types/profile';

type ProfileContentProps = Readonly<{
  canSave: boolean;
  fieldErrors: Partial<Record<keyof ProfileFormState, string>>;
  form: ProfileFormState;
  isEditing: boolean;
  isLoading: boolean;
  isSaving: boolean;
  profile: ProfileResponse | undefined;
  userInitials: string;
  onCancelEditing: () => void;
  onFieldChange: <K extends keyof ProfileFormState>(field: K, value: ProfileFormState[K]) => void;
  onSaveProfile: () => Promise<void>;
  onStartEditing: () => void;
}>;

function ProfileLoadingState() {
  const { t } = useTranslation();

  return <EmptyState status="loading">{t('common.loading.profile')}</EmptyState>;
}

function ProfileContent({
  canSave,
  fieldErrors,
  form,
  isEditing,
  isLoading,
  isSaving,
  profile,
  userInitials,
  onCancelEditing,
  onFieldChange,
  onSaveProfile,
  onStartEditing,
}: ProfileContentProps) {
  if (isLoading) {
    return <ProfileLoadingState />;
  }

  if (!profile) {
    return null;
  }

  return (
    <div>
      <ProfileUserCard profile={profile} userInitials={userInitials} />

      {!isEditing && <ProfileDetailsView onEdit={onStartEditing} profile={profile} />}

      {isEditing && (
        <ProfileEditForm
          canSave={canSave}
          fieldErrors={fieldErrors}
          form={form}
          isSaving={isSaving}
          onCancel={onCancelEditing}
          onFieldChange={onFieldChange}
          onSave={() => void onSaveProfile()}
        />
      )}
    </div>
  );
}

export default function ProfilePage() {
  const { t } = useTranslation();
  const {
    canSave,
    cancelEditing,
    fieldErrors,
    form,
    isEditing,
    isLoading,
    isSaving,
    profile,
    saveProfile,
    setField,
    startEditing,
    userInitials,
  } = useProfilePage();

  return (
    <PageContainer>
      <PageHeader actions={<ThemeToggle />} title={t('home.profile.title')} />

      <Card>
        <CardContent>
          <ProfileContent
            canSave={canSave}
            fieldErrors={fieldErrors}
            form={form}
            isEditing={isEditing}
            isLoading={isLoading}
            isSaving={isSaving}
            profile={profile}
            userInitials={userInitials}
            onCancelEditing={cancelEditing}
            onFieldChange={setField}
            onSaveProfile={saveProfile}
            onStartEditing={startEditing}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
