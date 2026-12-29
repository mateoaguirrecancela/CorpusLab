import { ChevronLeft, ChevronRight } from 'lucide-react';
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

      <span className="text-[0.8125rem] font-medium tabular-nums md:ml-auto">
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
