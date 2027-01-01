import { useCallback, useState } from 'react';
import type { AnnotationStep, ProjectType } from '@/modules/project/shared/types/project';
import {
  annotationStepKey,
  annotationValueToEditorValue,
  annotationValueToLabels,
  annotationValueToNerEntities,
  annotationValueToNotes,
  type AnnotationDraft,
  type AnnotationDraftByStep,
} from '@/modules/project/annotation/utils/annotationPageUtils';

const EMPTY_DRAFT: AnnotationDraft = {
  value: '',
  labels: [],
  notes: '',
  entities: [],
};

type UseAnnotationDraftParams = Readonly<{
  annotationProjectType: ProjectType;
  isReviewMode: boolean;
}>;

type UseAnnotationDraftResult = Readonly<{
  currentDraft: AnnotationDraft;
  getDraft: (step: AnnotationStep) => AnnotationDraft;
  resetDrafts: () => void;
  selectedLabels: string[];
  toggleLabel: (step: AnnotationStep, labelName: string) => void;
  updateDraft: (step: AnnotationStep, patch: Partial<AnnotationDraft>) => void;
}>;

export function useAnnotationDraft(
  currentStep: AnnotationStep | null,
  { annotationProjectType, isReviewMode }: UseAnnotationDraftParams,
): UseAnnotationDraftResult {
  const [draftByStep, setDraftByStep] = useState<AnnotationDraftByStep>({});

  const getDraft = useCallback(
    (step: AnnotationStep): AnnotationDraft => {
      const stepId = annotationStepKey(step);
      const draft = draftByStep[stepId];
      if (draft) {
        return draft;
      }

      return {
        value: annotationValueToEditorValue(step.annotation, annotationProjectType),
        labels: annotationValueToLabels(step.annotation, annotationProjectType),
        notes: annotationValueToNotes(step.annotation),
        entities: annotationValueToNerEntities(step.annotation),
      };
    },
    [annotationProjectType, draftByStep],
  );

  const updateDraft = useCallback(
    (step: AnnotationStep, patch: Partial<AnnotationDraft>) => {
      if (isReviewMode) {
        return;
      }

      const stepId = annotationStepKey(step);
      const currentDraft = getDraft(step);

      setDraftByStep((previous) => ({
        ...previous,
        [stepId]: {
          ...currentDraft,
          ...patch,
        },
      }));
    },
    [getDraft, isReviewMode],
  );

  const toggleLabel = useCallback(
    (step: AnnotationStep, labelName: string) => {
      const { labels } = getDraft(step);
      const hasLabel = labels.includes(labelName);

      const nextLabels = hasLabel
        ? labels.filter((existingLabel) => existingLabel !== labelName)
        : [...labels, labelName];

      updateDraft(step, { labels: nextLabels });
    },
    [getDraft, updateDraft],
  );

  const currentDraft = currentStep ? getDraft(currentStep) : EMPTY_DRAFT;
  const resetDrafts = useCallback(() => setDraftByStep({}), []);

  return {
    currentDraft,
    getDraft,
    resetDrafts,
    selectedLabels: currentDraft.labels,
    toggleLabel,
    updateDraft,
  };
}

export type { AnnotationDraft };
export type { NerAnnotationEntity } from '@/modules/project/annotation/utils/annotationPageUtils';
