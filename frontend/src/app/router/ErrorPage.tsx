import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { StatusPage } from '@/app/router/StatusPage';
import { IncompleteLogo } from '@/components/common/IncompleteLogo';
import { Button } from '@/components/ui/button';
import { buttonVariants } from '@/components/ui/buttonVariants';

type ErrorPageProps = {
  embedded?: boolean;
};

/** Takes the place of a page that fails while it is being shown. */
export function ErrorPage({ embedded = false }: Readonly<ErrorPageProps>) {
  const { t } = useTranslation();

  return (
    <StatusPage
      actions={
        <>
          <Button onClick={() => globalThis.location.reload()} type="button">
            {t('common.actions.reload')}
          </Button>
          <Link className={buttonVariants({ variant: 'outline' })} to="/home">
            {t('common.actions.backToHome')}
          </Link>
        </>
      }
      embedded={embedded}
      picture={<IncompleteLogo className="h-28 text-destructive md:h-48" />}
      title={t('common.pageError.title')}
    />
  );
}
