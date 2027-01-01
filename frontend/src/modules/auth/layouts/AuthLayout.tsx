import { useTranslation } from 'react-i18next';
import { Link, Outlet } from 'react-router';
import { Logo } from '@/components/common/Logo';

export default function AuthLayout() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-dvh flex-col bg-card px-4 pt-4 pb-7 md:px-8 md:pt-7 md:pb-8">
      <header>
        <Link
          className="inline-flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          to="/auth/login"
        >
          <Logo />
          <span className="font-semibold tracking-tight">{t('common.appName')}</span>
        </Link>
      </header>

      <main className="flex flex-1 justify-center pt-9 md:items-center md:py-6">
        <Outlet />
      </main>
    </div>
  );
}
