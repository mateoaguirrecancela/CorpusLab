import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { PageContainer } from '@/components/common/PageContainer';

/** Takes the place of a page whose code could not be downloaded. */
export function PageLoadError() {
  const { t } = useTranslation();

  return (
    <PageContainer>
      <EmptyState status="error">{t('common.pageLoadError')}</EmptyState>
    </PageContainer>
  );
}
