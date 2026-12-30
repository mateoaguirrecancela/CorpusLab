import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { BackButton } from '@/components/common/BackButton';
import { Progress } from '@/components/ui/progress';

type AnnotationWorkspaceHeaderProps = Readonly<{
  annotationCompletedSteps: number;
  annotationTotalSteps: number;
  areStepActionsDisabled: boolean;
  completionPercentage: number;
  fallbackTo: string;
  shouldShowHeaderProgress: boolean;
  subtitle: string;
  title: string;
  onBeforeNavigate: () => Promise<boolean>;
}>;

export function AnnotationWorkspaceHeader({
  annotationCompletedSteps,
  annotationTotalSteps,
  areStepActionsDisabled,
  completionPercentage,
  fallbackTo,
  shouldShowHeaderProgress,
  subtitle,
  title,
  onBeforeNavigate,
}: AnnotationWorkspaceHeaderProps) {
  const { t } = useTranslation();
  const { state } = useLocation();

  return (
    <header className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-2 px-3.5 pb-3 md:pr-4 md:pl-2">
      <BackButton
        className="md:ml-0"
        disabled={areStepActionsDisabled}
        fallbackTo={fallbackTo}
        onBeforeNavigate={onBeforeNavigate}
        state={state}
      />
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-xl leading-7 font-semibold tracking-tight">{title}</h1>
        <p className="truncate text-[0.8125rem] text-muted-foreground">{subtitle}</p>
      </div>
      {shouldShowHeaderProgress && (
        <div
          className="flex items-center gap-3 max-md:w-full md:w-55"
          title={t('project.annotationPage.completedSteps', {
            completed: annotationCompletedSteps,
            total: annotationTotalSteps,
          })}
        >
          <Progress
            aria-label={t('project.detail.cards.completion')}
            className="flex-1"
            value={completionPercentage}
          />
          <span className="text-[0.8125rem] font-semibold tabular-nums">
            {completionPercentage} %
          </span>
        </div>
      )}
    </header>
  );
}
