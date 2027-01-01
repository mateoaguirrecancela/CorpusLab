import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { useCollapsedSidebar, useHideMobileNavigation } from '@/components/layout/useAppShellStore';
import { AnnotationEditor } from '@/modules/project/annotation/components/AnnotationEditor';
import { AnnotationEntityList } from '@/modules/project/annotation/components/AnnotationEntityList';
import { AnnotationFooterActions } from '@/modules/project/annotation/components/AnnotationFooterActions';
import { AnnotationGuidelineContent } from '@/modules/project/annotation/components/AnnotationGuidelineContent';
import { AnnotationSidePanel } from '@/modules/project/annotation/components/AnnotationSidePanel';
import { AnnotationSourcePanel } from '@/modules/project/annotation/components/AnnotationSourcePanel';
import { AnnotationWorkspaceHeader } from '@/modules/project/annotation/components/AnnotationWorkspaceHeader';
import { useProjectAnnotationPage } from '@/modules/project/annotation/hooks/useProjectAnnotationPage';
import {
  annotationStepKey,
  projectTypeI18nKey,
} from '@/modules/project/annotation/utils/annotationPageUtils';

export default function ProjectAnnotationPage() {
  const { t } = useTranslation();
  const {
    activeNerLabel,
    annotationProjectType,
    annotationWorkspace,
    areStepActionsDisabled,
    canMoveNext,
    canMovePrevious,
    canRenderWorkspace,
    completionPercentage,
    csvLabelColumnValues,
    csvTargetColumnValue,
    currentDraft,
    currentGlobalStepIndex,
    currentStep,
    guidelinePdfError,
    guidelinePdfUrl,
    handleBackNavigation,
    handleFinishAction,
    handleNextAction,
    handlePreviousAction,
    handleToggleWarning,
    isAnnotationWorkspaceLoading,
    isInvalidProjectId,
    isLastStep,
    isProjectLoading,
    isReviewMode,
    isSavingCurrentStep,
    isSourceLoading,
    isWarningUpdating,
    labels,
    loadErrorMessage,
    nerLabelColorMap,
    nerSourceSelectionRef,
    nerSourceText,
    nerTextSegments,
    numericProjectId,
    project,
    removeNerEntity,
    reviewedParticipantLabel,
    reviewedParticipantUserId,
    savedChangesCount,
    selectedLabels,
    setActiveNerLabel,
    setSidePanelView,
    shouldShowHeaderProgress,
    sidePanelView,
    sourceFileName,
    sourceLoadError,
    sourceMimeType,
    sourceTextContent,
    sourceUrl,
    totalSteps,
    toggleLabel,
    updateDraft,
  } = useProjectAnnotationPage();

  useCollapsedSidebar();
  useHideMobileNavigation();

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const currentStepKey = currentStep ? annotationStepKey(currentStep) : null;

  // Each element starts from the top: the card scrolls on desktop and the page on mobile.
  useLayoutEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
    document.documentElement.scrollTop = 0;
  }, [currentStepKey]);

  const projectName = project?.name ?? '';
  const projectTypeName = project ? t(projectTypeI18nKey(project.projectType)) : '';

  return (
    <div className="flex flex-col max-md:min-h-[calc(100dvh-4rem)] md:h-dvh md:p-2.5">
      <AnnotationWorkspaceHeader
        annotationCompletedSteps={annotationWorkspace?.completedSteps ?? 0}
        annotationTotalSteps={annotationWorkspace?.totalSteps ?? 0}
        areStepActionsDisabled={areStepActionsDisabled}
        completionPercentage={completionPercentage}
        fallbackTo={isInvalidProjectId ? '/home/projects' : `/home/projects/${numericProjectId}`}
        onBeforeNavigate={handleBackNavigation}
        shouldShowHeaderProgress={shouldShowHeaderProgress}
        subtitle={isReviewMode ? projectName : projectTypeName}
        title={
          isReviewMode
            ? t('project.annotationPage.reviewTitle', {
                name: reviewedParticipantLabel ?? String(reviewedParticipantUserId),
              })
            : projectName
        }
      />

      {(isProjectLoading || isAnnotationWorkspaceLoading) && (
        <EmptyState className="flex-none px-3.5" status="loading">
          {t('project.annotationPage.loading')}
        </EmptyState>
      )}

      {loadErrorMessage.length > 0 && (
        <EmptyState className="flex-none px-3.5" status="error">
          {loadErrorMessage}
        </EmptyState>
      )}

      {canRenderWorkspace && currentStep == null && (
        <EmptyState className="flex-none px-3.5">
          {t('project.annotationPage.emptySteps')}
        </EmptyState>
      )}

      {canRenderWorkspace && currentStep != null && (
        <div className="flex min-h-0 flex-1 gap-2.5 max-md:flex-col">
          {/* On mobile this box disappears, so that the side panel goes between text and labels. */}
          <div
            className="flex min-w-0 flex-1 flex-col scroll-inset max-md:contents md:overflow-y-auto md:rounded-xl md:bg-card md:shadow-card"
            ref={scrollContainerRef}
          >
            <AnnotationSourcePanel
              annotationProjectType={annotationProjectType}
              csvLabelColumnValues={csvLabelColumnValues}
              csvTargetColumnValue={csvTargetColumnValue}
              currentStep={currentStep}
              isReviewMode={isReviewMode}
              isSourceLoading={isSourceLoading}
              isWarningUpdating={isWarningUpdating}
              nerLabelColorMap={nerLabelColorMap}
              nerSourceSelectionRef={nerSourceSelectionRef}
              nerSourceText={nerSourceText}
              nerTextSegments={nerTextSegments}
              onRemoveNerEntity={removeNerEntity}
              onToggleWarning={handleToggleWarning}
              sourceFileName={sourceFileName}
              sourceLoadError={sourceLoadError}
              sourceMimeType={sourceMimeType}
              sourceTextContent={sourceTextContent}
              sourceUrl={sourceUrl}
            />

            <section
              aria-label={t('project.annotationPage.annotationTitle')}
              className="sticky bottom-4 z-20 mx-auto mb-4 w-[calc(100%-3rem)] max-w-7xl rounded-3xl p-3 glass-bar max-md:order-3 max-md:bottom-[calc(0.5rem+env(safe-area-inset-bottom))] max-md:mt-auto max-md:mb-2 max-md:w-[calc(100%-1rem)] max-md:rounded-4xl max-md:p-2.5"
            >
              <AnnotationEditor
                activeNerLabel={activeNerLabel}
                annotationProjectType={annotationProjectType}
                currentDraft={currentDraft}
                currentStep={currentStep}
                isReviewMode={isReviewMode}
                labels={labels}
                onActiveNerLabelChange={setActiveNerLabel}
                onToggleLabel={toggleLabel}
                onUpdateDraft={updateDraft}
                selectedLabels={selectedLabels}
              />
              <AnnotationFooterActions
                areStepActionsDisabled={areStepActionsDisabled}
                canMoveNext={canMoveNext}
                canMovePrevious={canMovePrevious}
                currentGlobalStepIndex={currentGlobalStepIndex}
                isLastStep={isLastStep}
                isSavingCurrentStep={isSavingCurrentStep}
                onFinish={() => void handleFinishAction()}
                onNext={() => void handleNextAction()}
                onPrevious={() => void handlePreviousAction()}
                savedChangesCount={savedChangesCount}
                totalSteps={totalSteps}
              />
            </section>
          </div>

          <AnnotationSidePanel
            entityList={
              annotationProjectType === 'NER' ? (
                <AnnotationEntityList
                  entities={currentDraft.entities}
                  isReviewMode={isReviewMode}
                  nerLabelColorMap={nerLabelColorMap}
                  onRemove={(entity) => removeNerEntity(currentStep, entity)}
                />
              ) : null
            }
            guideline={
              <AnnotationGuidelineContent
                guidelinePdfAvailable={project?.guidelinePdfAvailable}
                guidelinePdfError={guidelinePdfError}
                guidelinePdfUrl={guidelinePdfUrl}
                guidelineText={project?.guidelineText}
              />
            }
            isReviewMode={isReviewMode}
            notes={currentDraft.notes}
            onNotesChange={(notes) => updateDraft(currentStep, { notes })}
            onViewChange={setSidePanelView}
            view={sidePanelView}
          />
        </div>
      )}
    </div>
  );
}
