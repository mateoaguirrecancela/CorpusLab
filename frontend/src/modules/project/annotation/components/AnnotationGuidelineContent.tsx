import { SquareArrowOutUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { buttonVariants } from '@/components/ui/buttonVariants';

type AnnotationGuidelineContentProps = Readonly<{
  guidelinePdfAvailable: boolean | undefined;
  guidelinePdfError: string;
  guidelinePdfUrl: string | null;
  guidelineText: string | null | undefined;
}>;

export function AnnotationGuidelineContent({
  guidelinePdfAvailable,
  guidelinePdfError,
  guidelinePdfUrl,
  guidelineText,
}: AnnotationGuidelineContentProps) {
  const { t } = useTranslation();
  const title = t('project.annotationPage.guidelineTitle');

  if (!guidelineText && guidelinePdfUrl != null) {
    return (
      <section className="flex flex-1 flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-heading">{title}</h2>
          <a
            aria-label={t('project.annotationPage.openGuidelineLabel')}
            className={buttonVariants({ variant: 'outline' })}
            href={guidelinePdfUrl}
            rel="noreferrer"
            target="_blank"
            title={t('project.annotationPage.openGuidelineLabel')}
          >
            <SquareArrowOutUpRight aria-hidden />
            {t('project.annotationPage.openGuideline')}
          </a>
        </div>
        <iframe
          className="min-h-105 w-full flex-1 rounded-lg border border-border"
          src={guidelinePdfUrl}
          title={title}
        />
      </section>
    );
  }

  return (
    <section>
      <h2 className="mb-3 text-heading">{title}</h2>
      {guidelineText ? (
        <p className="text-[0.9375rem] leading-relaxed wrap-anywhere whitespace-pre-wrap">
          {guidelineText}
        </p>
      ) : (
        <GuidelinePlaceholder error={guidelinePdfError} isLoading={guidelinePdfAvailable} />
      )}
    </section>
  );
}

function GuidelinePlaceholder({
  error,
  isLoading,
}: Readonly<{ error: string; isLoading?: boolean }>) {
  const { t } = useTranslation();

  if (error.length > 0) {
    return <EmptyState status="error">{error}</EmptyState>;
  }

  return isLoading ? (
    <EmptyState status="loading">{t('project.annotationPage.guidelinePdfLoading')}</EmptyState>
  ) : (
    <EmptyState>{t('project.detail.noGuideline')}</EmptyState>
  );
}
