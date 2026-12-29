import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { LoadingButton } from '@/components/common/LoadingButton';
import { Button } from '@/components/ui/button';
import { cn } from '@/shared/utils/cn';

type ProjectCreateStepLayoutProps = Readonly<{
  canContinue: boolean;
  children: ReactNode;
  continueLabel?: string;
  isSaving?: boolean;
  savingLabel?: string;
  title: string;
  onBack?: () => void;
  onContinue: () => void;
}>;

/** Title and content of a step, with its actions in a bar that floats over the bottom. */
export function ProjectCreateStepLayout({
  canContinue,
  children,
  continueLabel,
  isSaving = false,
  savingLabel = '',
  title,
  onBack,
  onContinue,
}: ProjectCreateStepLayoutProps) {
  const { t } = useTranslation();

  return (
    <>
      <section
        aria-busy={isSaving}
        className={cn('flex-1 pb-4 transition-opacity', isSaving && 'opacity-60')}
        inert={isSaving}
      >
        <h2 className="mb-4 text-xl font-semibold tracking-tight">{title}</h2>
        {children}
      </section>

      <div className="sticky bottom-3 z-20 flex gap-2 rounded-full p-1.5 glass-bar max-md:bottom-[calc(0.625rem+env(safe-area-inset-bottom))] md:-mx-3">
        {onBack && (
          <Button disabled={isSaving} onClick={onBack} type="button" variant="outline">
            {t('project.create.previousStep')}
          </Button>
        )}
        <LoadingButton
          className="ml-auto max-md:flex-1"
          disabled={!canContinue}
          isLoading={isSaving}
          loadingLabel={savingLabel}
          onClick={onContinue}
        >
          {continueLabel ?? t('project.create.nextStep')}
        </LoadingButton>
      </div>
    </>
  );
}
