import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  useResolveOwnProjectAnnotationWarningMutation,
  useSaveProjectAnnotationStepMutation,
  useToggleProjectAnnotationWarningMutation,
} from '@/modules/project/shared/hooks/useProjectQueries';
import { getProjectAnnotationSaveErrorMessage } from '@/modules/project/shared/services/projectService';
import type { AnnotationStep, ProjectType } from '@/modules/project/shared/types/project';
import {
  ANNOTATION_PAGE_SIZE,
  annotationStepKey,
  annotationValueToEditorValue,
  annotationValueToLabels,
  annotationValueToNerEntities,
  annotationValueToNotes,
  buildAnnotationPayload,
  type AnnotationDraft,
  type PersistCurrentStepResult,
} from '@/modules/project/annotation/utils/annotationPageUtils';

type UseAnnotationPersistenceParams = Readonly<{
  annotationOffset: number;
  annotationProjectType: ProjectType;
  currentStep: AnnotationStep | null;
  getDraft: (step: AnnotationStep) => AnnotationDraft;
  isReviewMode: boolean;
  numericProjectId: number;
  reviewedParticipantUserId: number | null;
}>;

type UseAnnotationPersistenceResult = Readonly<{
  handleBackNavigation: () => Promise<boolean>;
  handleToggleWarning: () => Promise<void>;
  hasUnsavedChanges: () => boolean;
  isSavingCurrentStep: boolean;
  isStepSavePending: boolean;
  isWarningUpdating: boolean;
  runAfterPersist: (onSuccess: () => void) => Promise<void>;
  /** Changes each time that some changes are saved. Zero until the first time. */
  savedChangesCount: number;
}>;

export function useAnnotationPersistence({
  annotationOffset,
  annotationProjectType,
  currentStep,
  getDraft,
  isReviewMode,
  numericProjectId,
  reviewedParticipantUserId,
}: UseAnnotationPersistenceParams): UseAnnotationPersistenceResult {
  const { t } = useTranslation();
  const [savingStepId, setSavingStepId] = useState<string | null>(null);
  const [savedChangesCount, setSavedChangesCount] = useState(0);
  // What was saved last: the step has it only after the next render, too late to leave the page.
  const lastSavedRef = useRef<{ content: string; stepId: string } | null>(null);
  const saveProjectAnnotationStepMutation = useSaveProjectAnnotationStepMutation();
  const toggleProjectAnnotationWarningMutation = useToggleProjectAnnotationWarningMutation(
    annotationOffset,
    ANNOTATION_PAGE_SIZE,
  );
  const resolveOwnProjectAnnotationWarningMutation = useResolveOwnProjectAnnotationWarningMutation(
    annotationOffset,
    ANNOTATION_PAGE_SIZE,
  );

  const buildPayload = ({ entities, labels, notes, value }: AnnotationDraft) =>
    buildAnnotationPayload(annotationProjectType, value, notes, entities, labels);

  const getSavedContent = (step: AnnotationStep): string => {
    if (lastSavedRef.current?.stepId === annotationStepKey(step)) {
      return lastSavedRef.current.content;
    }

    return JSON.stringify(
      buildPayload({
        entities: annotationValueToNerEntities(step.annotation),
        labels: annotationValueToLabels(step.annotation, annotationProjectType),
        notes: annotationValueToNotes(step.annotation),
        value: annotationValueToEditorValue(step.annotation, annotationProjectType),
      }),
    );
  };

  const hasUnsavedChanges = () =>
    !isReviewMode &&
    currentStep !== null &&
    JSON.stringify(buildPayload(getDraft(currentStep))) !== getSavedContent(currentStep);

  const persistCurrentStep = async (): Promise<PersistCurrentStepResult> => {
    if (isReviewMode) {
      return 'skipped';
    }

    if (!currentStep) {
      return 'skipped';
    }

    const payload = buildPayload(getDraft(currentStep));
    const hadChanges = hasUnsavedChanges();
    const stepId = annotationStepKey(currentStep);
    setSavingStepId(stepId);

    try {
      await saveProjectAnnotationStepMutation.mutateAsync({
        projectId: numericProjectId,
        datasetItemId: currentStep.datasetItemId,
        stepIndex: currentStep.stepIndex,
        annotation: payload,
      });

      lastSavedRef.current = { content: JSON.stringify(payload), stepId };
      if (hadChanges) {
        setSavedChangesCount((count) => count + 1);
      }

      return 'saved';
    } catch (error) {
      toast.error(getProjectAnnotationSaveErrorMessage(error));
      return 'error';
    } finally {
      setSavingStepId(null);
    }
  };

  const runAfterPersist = async (onSuccess: () => void) => {
    if (isReviewMode) {
      onSuccess();
      return;
    }

    const result = await persistCurrentStep();
    if (result !== 'error') {
      onSuccess();
    }
  };

  const handleBackNavigation = async () => {
    if (isReviewMode) {
      return true;
    }

    const result = await persistCurrentStep();
    if (result === 'error') {
      return false;
    }

    if (result === 'saved') {
      toast.success(t('project.annotationPage.autoSaved'));
    }

    return true;
  };

  const handleToggleWarning = async () => {
    if (!currentStep) {
      return;
    }

    const wasWarningActive = currentStep.warning;

    try {
      if (isReviewMode && reviewedParticipantUserId != null) {
        await toggleProjectAnnotationWarningMutation.mutateAsync({
          projectId: numericProjectId,
          participantUserId: reviewedParticipantUserId,
          datasetItemId: currentStep.datasetItemId,
          stepIndex: currentStep.stepIndex,
        });
        toast.success(
          t(
            wasWarningActive
              ? 'project.annotationPage.warningCleared'
              : 'project.annotationPage.warningMarked',
          ),
        );
        return;
      }

      if (currentStep.warning) {
        await resolveOwnProjectAnnotationWarningMutation.mutateAsync({
          projectId: numericProjectId,
          datasetItemId: currentStep.datasetItemId,
          stepIndex: currentStep.stepIndex,
        });
        toast.success(t('project.annotationPage.warningResolved'));
      }
    } catch {
      toast.error(t('project.annotationPage.errors.warningToggleFailed'));
    }
  };

  const currentStepId = currentStep ? annotationStepKey(currentStep) : null;

  return {
    handleBackNavigation,
    handleToggleWarning,
    hasUnsavedChanges,
    isSavingCurrentStep:
      saveProjectAnnotationStepMutation.isPending && savingStepId === currentStepId,
    isStepSavePending: saveProjectAnnotationStepMutation.isPending,
    isWarningUpdating:
      toggleProjectAnnotationWarningMutation.isPending ||
      resolveOwnProjectAnnotationWarningMutation.isPending,
    runAfterPersist,
    savedChangesCount,
  };
}
