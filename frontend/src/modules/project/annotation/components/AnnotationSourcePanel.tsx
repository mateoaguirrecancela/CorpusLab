import { TriangleAlert } from 'lucide-react';
import { type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AnnotationCsvSourceContent } from '@/modules/project/annotation/components/AnnotationCsvSourceContent';
import { AnnotationNerTextSegments } from '@/modules/project/annotation/components/AnnotationNerTextSegments';
import { PdfViewer } from '@/modules/project/annotation/components/PdfViewer';
import { type AnnotationStep, type ProjectType } from '@/modules/project/shared/types/project';
import {
  isCsvMimeType,
  isJsonSourceMimeType,
  type CsvLabelColumnValue,
  type NerAnnotationEntity,
  type NerTextSegment,
} from '@/modules/project/annotation/utils/annotationPageUtils';

const SOURCE_TEXT_CLASS_NAME = 'text-lg leading-[1.8] wrap-anywhere whitespace-pre-wrap';

type AnnotationSourcePanelProps = Readonly<{
  annotationProjectType: ProjectType;
  csvLabelColumnValues: CsvLabelColumnValue[];
  csvTargetColumnValue: string | null;
  currentStep: AnnotationStep;
  isReviewMode: boolean;
  isSourceLoading: boolean;
  isWarningUpdating: boolean;
  nerLabelColorMap: Map<string, string | null>;
  nerSourceSelectionRef: RefObject<HTMLDivElement | null>;
  nerSourceText: string;
  nerTextSegments: NerTextSegment[];
  sourceFileName: string | null;
  sourceLoadError: string;
  sourceMimeType: string;
  sourceTextContent: string | null;
  sourceUrl: string | null;
  onRemoveNerEntity: (step: AnnotationStep | null, entityToRemove: NerAnnotationEntity) => void;
  onToggleWarning: () => void;
}>;

/** File, state and content of the element to annotate. */
export function AnnotationSourcePanel({
  annotationProjectType,
  csvLabelColumnValues,
  csvTargetColumnValue,
  currentStep,
  isReviewMode,
  isSourceLoading,
  isWarningUpdating,
  nerLabelColorMap,
  nerSourceSelectionRef,
  nerSourceText,
  nerTextSegments,
  sourceFileName,
  sourceLoadError,
  sourceMimeType,
  sourceTextContent,
  sourceUrl,
  onRemoveNerEntity,
  onToggleWarning,
}: AnnotationSourcePanelProps) {
  const { t } = useTranslation();
  const isNer = annotationProjectType === 'NER';

  const renderContent = () => {
    if (isSourceLoading) {
      return (
        <EmptyState className="flex-none" status="loading">
          {t('project.annotationPage.sourceLoading')}
        </EmptyState>
      );
    }

    if (sourceLoadError.length > 0) {
      return (
        <EmptyState className="flex-none" status="error">
          {sourceLoadError}
        </EmptyState>
      );
    }

    const nerText = (
      <AnnotationNerTextSegments
        currentStep={currentStep}
        isReviewMode={isReviewMode}
        nerLabelColorMap={nerLabelColorMap}
        nerSourceSelectionRef={nerSourceSelectionRef}
        nerTextSegments={nerTextSegments}
        onRemoveNerEntity={onRemoveNerEntity}
      />
    );

    if (isCsvMimeType(currentStep.sourceMimeType)) {
      return (
        <AnnotationCsvSourceContent csvLabelColumnValues={csvLabelColumnValues}>
          {isNer ? nerText : <p className={SOURCE_TEXT_CLASS_NAME}>{csvTargetColumnValue}</p>}
        </AnnotationCsvSourceContent>
      );
    }

    return (
      <div className="flex flex-1 flex-col gap-6">
        {sourceUrl != null && sourceMimeType.toLowerCase().startsWith('image/') && (
          <img
            alt={t('project.annotationPage.sourceImageAlt')}
            className="mx-auto max-w-full rounded-lg"
            src={sourceUrl}
          />
        )}

        {sourceUrl != null && sourceMimeType.toLowerCase().includes('pdf') && (
          <PdfViewer title={sourceFileName ?? currentStep.sourceName} url={sourceUrl} />
        )}

        {isNer && nerSourceText.length > 0 && nerText}

        {!isNer &&
          sourceTextContent != null &&
          (isJsonSourceMimeType(sourceMimeType, sourceFileName) ? (
            <pre className="text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap">
              {sourceTextContent}
            </pre>
          ) : (
            <p className={SOURCE_TEXT_CLASS_NAME}>{sourceTextContent}</p>
          ))}

        {!isNer && sourceUrl == null && sourceTextContent == null && (
          <div className="space-y-4">
            <EmptyState>{t('project.annotationPage.sourceNotSupported')}</EmptyState>
            <p className={SOURCE_TEXT_CLASS_NAME}>{currentStep.preview}</p>
          </div>
        )}
      </div>
    );
  };

  const warningLabelKey = isReviewMode ? 'warningRemove' : 'warningResolve';

  return (
    <section
      aria-label={t('project.annotationPage.sourceTitle')}
      className="flex flex-col p-4 max-md:order-1 max-md:mx-2 max-md:rounded-xl max-md:bg-card max-md:shadow-card md:flex-1 md:px-0 md:pt-5"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col md:px-8">
        <div className="mb-3.5 flex min-h-9 flex-wrap items-center gap-1.5">
          <Badge className="max-w-full" variant="neutral">
            <span className="truncate">{sourceFileName ?? currentStep.sourceName}</span>
          </Badge>
          <Badge variant={currentStep.completed ? 'success' : 'neutral'}>
            {currentStep.completed
              ? t('project.annotationPage.status.completed')
              : t('project.annotationPage.status.pending')}
          </Badge>
          {currentStep.completed && (isReviewMode || currentStep.warning) && (
            <Button
              className="ml-auto"
              disabled={isWarningUpdating}
              onClick={onToggleWarning}
              type="button"
              variant={currentStep.warning ? 'destructive' : 'outline'}
            >
              <TriangleAlert aria-hidden />
              {t(`project.annotationPage.${currentStep.warning ? warningLabelKey : 'warningMark'}`)}
            </Button>
          )}
        </div>
        {renderContent()}
      </div>
    </section>
  );
}
