import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { StatusPage } from '@/app/router/StatusPage';
import { IncompleteLogo } from '@/components/common/IncompleteLogo';
import { buttonVariants } from '@/components/ui/buttonVariants';

type NotFoundPageProps = {
  embedded?: boolean;
};

export default function NotFoundPage({ embedded = false }: Readonly<NotFoundPageProps>) {
  const { t } = useTranslation();

  return (
    <StatusPage
      actions={
        <Link className={buttonVariants()} to="/home">
          {t('common.actions.backToHome')}
        </Link>
      }
      embedded={embedded}
      picture={
        <div
          aria-label={t('common.notFound.code')}
          className="flex items-center text-[8.5rem] leading-[0.8] font-bold tracking-tighter select-none md:text-[15.5rem]"
          role="img"
        >
          4
          <IncompleteLogo className="mr-[0.04em] ml-[0.08em] h-[0.78em] text-(--primary)" />4
        </div>
      }
      title={t('common.notFound.name')}
    />
  );
}
