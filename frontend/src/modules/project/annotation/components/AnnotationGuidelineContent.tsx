import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { PdfViewer } from '@/modules/project/annotation/components/PdfViewer';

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
      <PdfViewer
        heading={<h2 className="min-w-0 truncate text-heading">{title}</h2>}
        title={title}
        url={guidelinePdfUrl}
      />
    );
  }

  return (
    <section>
      <h2 className="mb-3 text-heading">{title}</h2>
      {guidelineText ? (
        <p className="text-base leading-relaxed wrap-anywhere whitespace-pre-wrap">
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
