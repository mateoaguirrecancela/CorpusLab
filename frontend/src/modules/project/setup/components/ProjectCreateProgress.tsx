import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { type WizardStep } from '@/modules/project/setup/hooks/useProjectCreatePage';
import { cn } from '@/shared/utils/cn';

const STEP_NAMES = ['info', 'dataset', 'task', 'guideline', 'assignment'] as const;

type ProjectCreateProgressProps = Readonly<{
  currentStep: WizardStep;
  isDisabled?: boolean;
  onStepChange: (step: WizardStep) => void;
}>;

/** Steps of the wizard. The ones already completed can be opened again. */
export function ProjectCreateProgress({
  currentStep,
  isDisabled = false,
  onStepChange,
}: ProjectCreateProgressProps) {
  const { t } = useTranslation();

  return (
    <div>
      <p className="mb-2 text-sm text-muted-foreground md:hidden">
        {t('project.create.stepCount', { current: currentStep, total: STEP_NAMES.length })}
      </p>

      <ol className="grid grid-cols-5 gap-1.5 md:gap-2">
        {STEP_NAMES.map((stepName, index) => {
          const step = (index + 1) as WizardStep;
          const isCompleted = step < currentStep;

          return (
            <li key={stepName}>
              <button
                aria-current={step === currentStep ? 'step' : undefined}
                className={cn(
                  'flex w-full items-center gap-1.5 border-t-4 pt-2.5 text-left text-sm font-medium transition-colors outline-none focus-visible:rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 max-md:h-5',
                  step <= currentStep ? 'border-link' : 'border-track text-muted-foreground',
                  step === currentStep && 'font-semibold',
                )}
                disabled={!isCompleted || isDisabled}
                onClick={() => onStepChange(step)}
                type="button"
              >
                <span className="max-md:sr-only">{t(`project.create.steps.${stepName}`)}</span>
                {isCompleted && <Check aria-hidden className="size-4 text-link max-md:hidden" />}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
