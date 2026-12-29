import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { Spinner } from '@/components/ui/spinner';
import { useOAuthRedirect } from '@/modules/auth/hooks/useOAuthRedirect';

export default function OAuthRedirectPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  useOAuthRedirect(searchParams);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-card p-4">
      <p className="flex items-center gap-3 text-lg font-semibold tracking-tight" role="status">
        <Spinner aria-hidden className="size-5 text-link" />
        {t('auth.oauth.completing')}
      </p>
    </div>
  );
}
