import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Logo } from '@/components/common/Logo';
import { cn } from '@/shared/utils/cn';

type StatusPageProps = Readonly<{
  actions: ReactNode;
  /** Inside the application, which already has its menu. */
  embedded: boolean;
  picture: ReactNode;
  title: string;
}>;

/** What is shown in place of a page that does not exist or has failed. */
export function StatusPage({ actions, embedded, picture, title }: StatusPageProps) {
  const { t } = useTranslation();

  return (
    <div
      className={cn('flex flex-col', embedded ? 'min-h-[75dvh] md:min-h-dvh' : 'min-h-dvh bg-card')}
    >
      {!embedded && (
        <header className="px-4 pt-4 md:px-8 md:pt-7">
          <Link
            className="inline-flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            to="/home"
          >
            <Logo />
            <span className="font-semibold tracking-tight">{t('common.appName')}</span>
          </Link>
        </header>
      )}

      <section className="flex flex-1 flex-col items-center justify-center px-5 py-10 text-center">
        {picture}
        <h1 className="mt-10 text-title md:mt-12">{title}</h1>
        <div className="mt-6 flex flex-wrap justify-center gap-2">{actions}</div>
      </section>
    </div>
  );
}
