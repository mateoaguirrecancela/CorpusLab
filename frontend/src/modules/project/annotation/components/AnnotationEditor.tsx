import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { Input } from '@/components/ui/input';
import { AnnotationLabelBar } from '@/modules/project/annotation/components/AnnotationLabelBar';
import {
  annotationStepKey,
  type AnnotationDraft,
} from '@/modules/project/annotation/utils/annotationPageUtils';
import type {
  AnnotationStep,
  ProjectSetupLabel,
  ProjectType,
} from '@/modules/project/shared/types/project';

type AnnotationEditorProps = Readonly<{
  activeNerLabel: string;
  annotationProjectType: ProjectType;
  currentDraft: AnnotationDraft;
  currentStep: AnnotationStep;
  isReviewMode: boolean;
  labels: ProjectSetupLabel[];
  selectedLabels: string[];
  onActiveNerLabelChange: (labelName: string) => void;
  onToggleLabel: (step: AnnotationStep, labelName: string) => void;
  onUpdateDraft: (step: AnnotationStep, patch: Partial<AnnotationDraft>) => void;
}>;

/** Where the annotation is given: labels, or a text box in Seq2Seq. */
export function AnnotationEditor({
  activeNerLabel,
  annotationProjectType,
  currentDraft,
  currentStep,
  isReviewMode,
  labels,
  selectedLabels,
  onActiveNerLabelChange,
  onToggleLabel,
  onUpdateDraft,
}: AnnotationEditorProps) {
  const { t } = useTranslation();
  const stepKey = annotationStepKey(currentStep);

  if (annotationProjectType === 'SEQ2SEQ') {
    return (
      <textarea
        aria-label={t('project.annotationPage.annotationTitle')}
        className="field-sizing-content max-h-60 w-full resize-none bg-transparent px-2 py-1.5 text-base leading-relaxed outline-none placeholder:text-muted-foreground not-supports-[field-sizing:content]:min-h-24"
        onChange={(event) => onUpdateDraft(currentStep, { value: event.currentTarget.value })}
        placeholder={t('project.annotationPage.fields.annotationPlaceholder')}
        readOnly={isReviewMode}
        value={currentDraft.value}
      />
    );
  }

  if (annotationProjectType === 'NER') {
    return labels.length === 0 ? (
      <EmptyState className="px-2 py-1.5">{t('project.annotationPage.nerNoLabels')}</EmptyState>
    ) : (
      <AnnotationLabelBar
        entities={currentDraft.entities}
        isDisabled={isReviewMode}
        key={stepKey}
        labels={labels}
        marker="color"
        onSelect={onActiveNerLabelChange}
        selectedLabels={activeNerLabel ? [activeNerLabel] : []}
      />
    );
  }

  const isMultiLabel = annotationProjectType === 'TEXT_CLASSIFICATION_MULTILABEL';

  if (labels.length === 0) {
    return (
      <Input
        aria-label={t('project.annotationPage.classificationTitle')}
        onChange={(event) => onUpdateDraft(currentStep, { value: event.currentTarget.value })}
        placeholder={t(
          isMultiLabel
            ? 'project.annotationPage.fields.labelsPlaceholder'
            : 'project.annotationPage.fields.selectLabelPlaceholder',
        )}
        readOnly={isReviewMode}
        value={currentDraft.value}
      />
    );
  }

  return (
    <AnnotationLabelBar
      isDisabled={isReviewMode}
      key={stepKey}
      labels={labels}
      marker={isMultiLabel ? 'check' : 'radio'}
      onSelect={(labelName) =>
        isMultiLabel
          ? onToggleLabel(currentStep, labelName)
          : onUpdateDraft(currentStep, {
              value: currentDraft.value === labelName ? '' : labelName,
            })
      }
      selectedLabels={isMultiLabel ? selectedLabels : [currentDraft.value]}
    />
  );
}
