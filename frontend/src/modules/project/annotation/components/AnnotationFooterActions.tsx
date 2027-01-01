import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

type AnnotationFooterActionsProps = Readonly<{
  areStepActionsDisabled: boolean;
  canMoveNext: boolean;
  canMovePrevious: boolean;
  currentGlobalStepIndex: number;
  isLastStep: boolean;
  isSavingCurrentStep: boolean;
  /** Each new value shows for a moment that the changes were saved. */
  savedChangesCount: number;
  totalSteps: number;
  onFinish: () => void;
  onNext: () => void;
  onPrevious: () => void;
}>;

export function AnnotationFooterActions({
  areStepActionsDisabled,
  canMoveNext,
  canMovePrevious,
  currentGlobalStepIndex,
  isLastStep,
  isSavingCurrentStep,
  savedChangesCount,
  totalSteps,
  onFinish,
  onNext,
  onPrevious,
}: AnnotationFooterActionsProps) {
  const { t } = useTranslation();

  return (
    <div className="mt-3 flex items-center gap-3 max-md:mt-2">
      <Button
        aria-label={t('project.annotationPage.previous')}
        disabled={!canMovePrevious || areStepActionsDisabled}
        onClick={onPrevious}
        size="icon"
        title={t('project.annotationPage.previous')}
        type="button"
        variant="outline"
      >
        <ChevronLeft />
      </Button>

      {/* It keeps its place while empty, so that nothing moves when the message appears. */}
      <span className="min-w-4 text-xs font-medium text-success md:ml-auto" role="status">
        {savedChangesCount > 0 && (
          <span
            className="flex animate-saved-notice items-center gap-1 opacity-0"
            key={savedChangesCount}
          >
            <Check aria-hidden className="size-4" />
            <span className="max-md:sr-only">{t('project.annotationPage.savedNotice')}</span>
          </span>
        )}
      </span>

      <span className="text-sm font-medium tabular-nums">
        {t('project.annotationPage.position', {
          current: currentGlobalStepIndex,
          total: totalSteps,
        })}
      </span>

      <Button
        className="max-md:flex-1"
        disabled={areStepActionsDisabled || (!isLastStep && !canMoveNext)}
        onClick={isLastStep ? onFinish : onNext}
        type="button"
      >
        {isSavingCurrentStep && <Spinner aria-hidden data-icon="inline-start" />}
        {isLastStep ? t('project.annotationPage.finish') : t('project.annotationPage.next')}
        {!isLastStep && <ChevronRight data-icon="inline-end" />}
      </Button>
    </div>
  );
}
