import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadErrorCard } from '@/components/common/LoadErrorCard';
import { LoadingButton } from '@/components/common/LoadingButton';
import { PageContainer } from '@/components/common/PageContainer';
import { useHideMobileNavigation } from '@/components/layout/useAppShellStore';
import { Button } from '@/components/ui/button';
import { cn } from '@/shared/utils/cn';
import { ProfileDetailsView } from '@/modules/auth/profile/components/ProfileDetailsView';
import { ProfileEditForm } from '@/modules/auth/profile/components/ProfileEditForm';
import { ProfileUserCard } from '@/modules/auth/profile/components/ProfileUserCard';
import { useProfilePage } from '@/modules/auth/profile/hooks/useProfilePage';

export default function ProfilePage() {
  const { t } = useTranslation();
  const {
    canSave,
    cancelEditing,
    errorMessage,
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

  useHideMobileNavigation(isEditing);

  return (
    <PageContainer className={cn('max-w-3xl', isEditing && 'max-md:pb-24')}>
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h1 className="text-title">{t('home.profile.title')}</h1>

        {profile && !isEditing && (
          <Button onClick={startEditing} type="button" variant="outline">
            {t('common.actions.editProfile')}
          </Button>
        )}

        {isEditing && (
          <div className="flex gap-2 max-md:fixed max-md:inset-x-2.5 max-md:bottom-[calc(0.625rem+env(safe-area-inset-bottom))] max-md:z-20 max-md:rounded-full max-md:p-1.5 max-md:glass-bar max-md:*:flex-1">
            <Button disabled={isSaving} onClick={cancelEditing} type="button" variant="outline">
              {t('common.actions.cancel')}
            </Button>
            <LoadingButton
              disabled={!canSave}
              isLoading={isSaving}
              loadingLabel={t('common.actions.saving')}
              onClick={() => void saveProfile()}
            >
              {t('common.actions.saveChanges')}
            </LoadingButton>
          </div>
        )}
      </div>

      {isLoading && <EmptyState status="loading">{t('common.loading.profile')}</EmptyState>}

      {errorMessage.length > 0 && <LoadErrorCard message={errorMessage} />}

      {profile && (
        <>
          <ProfileUserCard profile={profile} userInitials={userInitials} />
          {isEditing ? (
            <ProfileEditForm fieldErrors={fieldErrors} form={form} onFieldChange={setField} />
          ) : (
            <ProfileDetailsView profile={profile} />
          )}
        </>
      )}
    </PageContainer>
  );
}
