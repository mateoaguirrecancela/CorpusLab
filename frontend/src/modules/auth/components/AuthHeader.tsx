import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import corpusLabLogo from '@/assets/corpuslab.webp';
import { Button } from '@/components/ui/button';

export function AuthHeader() {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-3">
        <Link to="/auth/login" className="group inline-flex items-center gap-2 text-foreground">
          <img
            alt="CorpusLab"
            className="size-10 rounded-sm object-cover dark:hue-rotate-180 dark:invert"
            src={corpusLabLogo}
          />
          <span className="hidden text-lg font-semibold tracking-tight sm:inline">
            {t('common.appName')}
          </span>
        </Link>

        <nav className="flex items-center gap-3 text-sm font-medium">
          <Link
            className="rounded-lg px-3 py-1 whitespace-nowrap text-primary hover:bg-accent"
            to="/auth/login"
          >
            {t('auth.header.login')}
          </Link>
          <Link to="/auth/signup">
            <Button size="sm" type="button">
              {t('auth.header.signup')}
            </Button>
          </Link>
        </nav>
      </div>
    </header>
  );
}
