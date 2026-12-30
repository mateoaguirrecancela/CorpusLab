import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { useAnnotationDraft } from '@/modules/project/annotation/hooks/useAnnotationDraft';
import { useAnnotationNavigation } from '@/modules/project/annotation/hooks/useAnnotationNavigation';
import { useAnnotationPersistence } from '@/modules/project/annotation/hooks/useAnnotationPersistence';
import { useAnnotationWorkspace } from '@/modules/project/annotation/hooks/useAnnotationWorkspace';
import { useGuidelinePdf } from '@/modules/project/annotation/hooks/useGuidelinePdf';
import { useNerSelection } from '@/modules/project/annotation/hooks/useNerSelection';
import { useAnnotationSourcePreview } from '@/modules/project/annotation/hooks/useAnnotationSourcePreview';
import { useSaveBeforeLeaving } from '@/modules/project/annotation/hooks/useSaveBeforeLeaving';
import { useAnnotationUIStore } from '@/modules/project/annotation/stores/useAnnotationUIStore';
import {
  findCsvColumnValue,
  isCsvMimeType,
  type CsvLabelColumnValue,
} from '@/modules/project/annotation/utils/annotationPageUtils';
import { isPositiveId } from '@/modules/project/shared/utils/projectFormUtils';
import { normalizeCompletionPercentage } from '@/modules/project/shared/utils/projectUtils';

export function useProjectAnnotationPage() {
  const navigate = useNavigate();
  // Where the project was opened from: it goes back with the user to the project page.
  const { state: projectBackState } = useLocation();
  const { projectId } = useParams();
  const [searchParams] = useSearchParams();

  const numericProjectId = useMemo(() => Number(projectId), [projectId]);
  const isInvalidProjectId = !isPositiveId(numericProjectId);
  const reviewedParticipantUserId = useMemo(() => {
    const rawParticipantUserId = searchParams.get('participantUserId');
    if (!rawParticipantUserId) {
      return null;
    }

    const parsedParticipantUserId = Number(rawParticipantUserId);
    if (!Number.isInteger(parsedParticipantUserId) || !isPositiveId(parsedParticipantUserId)) {
      return null;
    }

    return parsedParticipantUserId;
  }, [searchParams]);
  const isReviewMode = reviewedParticipantUserId != null;

  const {
    activeNerLabel,
    annotationOffset,
    hasResolvedResumeStep,
    resetAnnotationUI,
    resumeGlobalStepIndex,
    setActiveNerLabel,
    setAnnotationOffset,
    setHasResolvedResumeStep,
    setResumeGlobalStepIndex,
    setSidePanelView,
    sidePanelView,
  } = useAnnotationUIStore();

  const {
    annotationProjectType,
    annotationTargetColumn,
    annotationWorkspace,
    canRenderWorkspace,
    detailErrorMessage,
    isAnnotationWorkspaceLoading,
    isProjectLoading,
    labels,
    project,
    reviewedParticipant,
    totalSteps,
    workspaceErrorMessage,
  } = useAnnotationWorkspace({
    annotationOffset,
    isInvalidProjectId,
    isReviewMode,
    numericProjectId,
    reviewedParticipantUserId,
  });

  const {
    canMoveNext,
    canMovePrevious,
    currentGlobalStepIndex,
    currentStep,
    goToNextStep,
    goToPreviousStep,
    isLastStep,
  } = useAnnotationNavigation({
    annotationOffset,
    annotationWorkspace,
    hasResolvedResumeStep,
    isInvalidProjectId,
    isReviewMode,
    resumeGlobalStepIndex,
    setAnnotationOffset,
    setHasResolvedResumeStep,
    setResumeGlobalStepIndex,
  });

  const {
    isSourceLoading,
    sourceUrl,
    sourceTextContent,
    sourceMimeType,
    sourceFileName,
    sourceLoadError,
  } = useAnnotationSourcePreview(currentStep, numericProjectId);

  const { currentDraft, getDraft, resetDrafts, selectedLabels, toggleLabel, updateDraft } =
    useAnnotationDraft(currentStep, {
      annotationProjectType,
      isReviewMode,
    });

  useEffect(() => {
    resetAnnotationUI();
    resetDrafts();
    if (reviewedParticipantUserId != null) {
      setSidePanelView('notes');
    }
  }, [
    numericProjectId,
    resetAnnotationUI,
    resetDrafts,
    reviewedParticipantUserId,
    setSidePanelView,
  ]);

  const { guidelinePdfError, guidelinePdfUrl } = useGuidelinePdf(project);

  const {
    nerLabelColorMap,
    nerSourceSelectionRef,
    nerSourceText,
    nerTextSegments,
    removeNerEntity,
  } = useNerSelection({
    activeNerLabel,
    annotationProjectType,
    annotationTargetColumn,
    currentDraft,
    currentStep,
    getDraft,
    isReviewMode,
    labels,
    setActiveNerLabel,
    sourceTextContent,
    updateDraft,
  });

  const {
    handleBackNavigation,
    handleToggleWarning,
    hasUnsavedChanges,
    isSavingCurrentStep,
    isStepSavePending,
    isWarningUpdating,
    runAfterPersist,
    savedChangesCount,
  } = useAnnotationPersistence({
    annotationOffset,
    annotationProjectType,
    currentStep,
    getDraft,
    isReviewMode,
    numericProjectId,
    reviewedParticipantUserId,
  });

  useSaveBeforeLeaving({ hasUnsavedChanges, save: handleBackNavigation });

  const handlePreviousAction = async () => {
    await runAfterPersist(goToPreviousStep);
  };

  const handleNextAction = async () => {
    await runAfterPersist(goToNextStep);
  };

  const handleFinishAction = async () => {
    if (await handleBackNavigation()) {
      navigate(`/home/projects/${numericProjectId}`, { state: projectBackState });
    }
  };

  const completionPercentage = normalizeCompletionPercentage(
    annotationWorkspace?.completionPercentage ?? 0,
  );

  const csvTargetColumnValue = useMemo(() => {
    if (!currentStep || !isCsvMimeType(currentStep.sourceMimeType)) {
      return null;
    }

    const normalizedTarget = annotationTargetColumn?.trim().toLowerCase() ?? '';

    if (normalizedTarget.length > 0) {
      const targetValue = findCsvColumnValue(normalizedTarget, currentStep.rowValues);

      if (targetValue != null) {
        return targetValue;
      }
    }

    return currentStep.preview;
  }, [annotationTargetColumn, currentStep]);

  const csvLabelColumnValues = useMemo<CsvLabelColumnValue[]>(() => {
    if (!currentStep || !isCsvMimeType(currentStep.sourceMimeType)) {
      return [];
    }

    const normalizedTarget = annotationTargetColumn?.trim().toLowerCase() ?? '';

    return labels
      .map((label) => ({
        name: label.name,
        value: findCsvColumnValue(label.name, currentStep.rowValues),
      }))
      .filter((entry): entry is CsvLabelColumnValue => {
        const normalizedName = entry.name.trim().toLowerCase();

        return (
          normalizedName.length > 0 && normalizedName !== normalizedTarget && entry.value !== null
        );
      });
  }, [annotationTargetColumn, currentStep, labels]);

  const areStepActionsDisabled =
    isAnnotationWorkspaceLoading || (!isReviewMode && isStepSavePending);
  const shouldShowHeaderProgress = !isInvalidProjectId && canRenderWorkspace;
  const reviewedParticipantLabel = reviewedParticipant
    ? `${reviewedParticipant.firstName} ${reviewedParticipant.lastName}`
    : null;

  return {
    activeNerLabel,
    annotationProjectType,
    annotationTargetColumn,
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
    loadErrorMessage: detailErrorMessage || workspaceErrorMessage,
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
  };
}

export type ProjectAnnotationPageState = ReturnType<typeof useProjectAnnotationPage>;
