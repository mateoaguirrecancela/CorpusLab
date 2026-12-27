import { CheckCircle2, Tag } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OptionSelect } from '@/components/common/OptionSelect';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  type AnnotationDraft,
  getLabelStyle,
  projectTypeI18nKey,
} from '@/modules/project/annotation/utils/annotationPageUtils';
import type {
  AnnotationStep,
  ProjectDetail,
  ProjectSetupLabel,
  ProjectType,
} from '@/modules/project/shared/types/project';

type AnnotationEditorSidebarProps = Readonly<{
  activeNerLabel: string;
  annotationProjectType: ProjectType;
  classificationHeading: string;
  currentDraft: AnnotationDraft;
  currentStep: AnnotationStep;
  isReviewMode: boolean;
  labels: ProjectSetupLabel[];
  project: ProjectDetail | undefined;
  selectedLabels: string[];
  onActiveNerLabelChange: (labelName: string) => void;
  onToggleLabel: (step: AnnotationStep, labelName: string) => void;
  onUpdateDraft: (step: AnnotationStep, patch: Partial<AnnotationDraft>) => void;
}>;

export function AnnotationEditorSidebar({
  activeNerLabel,
  annotationProjectType,
  classificationHeading,
  currentDraft,
  currentStep,
  isReviewMode,
  labels,
  project,
  selectedLabels,
  onActiveNerLabelChange,
  onToggleLabel,
  onUpdateDraft,
}: AnnotationEditorSidebarProps) {
  const { t } = useTranslation();

  return (
    <aside>
      <Card className="h-full">
        {project && (
          <CardHeader>
            <CardTitle>
              <h1>{t(projectTypeI18nKey(project.projectType))}</h1>
            </CardTitle>
          </CardHeader>
        )}
        <CardContent className="space-y-4">
          <section>
            <h3 className="flex items-center gap-2 text-label">
              <Tag className="size-4" />
              {classificationHeading}
            </h3>

            <div className="mt-3 space-y-3">
              {annotationProjectType === 'TEXT_CLASSIFICATION_SIMPLE' && labels.length > 0 && (
                <OptionSelect
                  aria-label={classificationHeading}
                  disabled={isReviewMode}
                  onValueChange={(value) => onUpdateDraft(currentStep, { value })}
                  options={[
                    { label: t('project.annotationPage.fields.selectLabelPlaceholder'), value: '' },
                    ...labels.map((label) => ({ label: label.name, value: label.name })),
                  ]}
                  value={currentDraft.value}
                />
              )}

              {annotationProjectType === 'TEXT_CLASSIFICATION_MULTILABEL' && labels.length > 0 && (
                <div className="grid gap-2">
                  {labels.map((label) => {
                    const selected = selectedLabels.includes(label.name);

                    return (
                      <button
                        className={[
                          'flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm font-medium transition dark:text-foreground!',
                          selected ? 'bg-primary/5' : 'hover:bg-background',
                          isReviewMode ? 'cursor-default opacity-80' : 'cursor-pointer',
                        ].join(' ')}
                        disabled={isReviewMode}
                        key={label.name}
                        onClick={() => onToggleLabel(currentStep, label.name)}
                        style={getLabelStyle(label, selected)}
                        type="button"
                      >
                        <span className="truncate">{label.name}</span>
                        {selected && <CheckCircle2 aria-hidden className="size-4" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {annotationProjectType === 'NER' && labels.length > 0 && (
                <div className="space-y-3">
                  <div className="grid gap-2">
                    {labels.map((label) => {
                      const selected = activeNerLabel === label.name;

                      return (
                        <button
                          className={[
                            'flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm font-medium transition dark:text-foreground!',
                            selected ? 'bg-primary/5' : 'hover:bg-transparent',
                            isReviewMode ? 'cursor-default opacity-80' : 'cursor-pointer',
                          ].join(' ')}
                          disabled={isReviewMode}
                          key={label.name}
                          onClick={() => onActiveNerLabelChange(label.name)}
                          style={getLabelStyle(label, selected)}
                          type="button"
                        >
                          <span className="truncate">{label.name}</span>
                          {selected && <CheckCircle2 aria-hidden className="size-4" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {annotationProjectType === 'SEQ2SEQ' && (
                <Textarea
                  disabled={isReviewMode}
                  onChange={(event) =>
                    onUpdateDraft(currentStep, { value: event.currentTarget.value })
                  }
                  placeholder={t('project.annotationPage.fields.annotationPlaceholder')}
                  readOnly={isReviewMode}
                  rows={5}
                  value={currentDraft.value}
                />
              )}

              {annotationProjectType === 'TEXT_CLASSIFICATION_SIMPLE' && labels.length === 0 && (
                <Input
                  disabled={isReviewMode}
                  onChange={(event) =>
                    onUpdateDraft(currentStep, { value: event.currentTarget.value })
                  }
                  placeholder={t('project.annotationPage.fields.selectLabelPlaceholder')}
                  readOnly={isReviewMode}
                  value={currentDraft.value}
                />
              )}

              {annotationProjectType === 'TEXT_CLASSIFICATION_MULTILABEL' &&
                labels.length === 0 && (
                  <Input
                    disabled={isReviewMode}
                    onChange={(event) =>
                      onUpdateDraft(currentStep, { value: event.currentTarget.value })
                    }
                    placeholder={t('project.annotationPage.fields.labelsPlaceholder')}
                    readOnly={isReviewMode}
                    value={currentDraft.value}
                  />
                )}

              {annotationProjectType === 'NER' && labels.length === 0 && (
                <EmptyState>{t('project.annotationPage.nerNoLabels')}</EmptyState>
              )}
            </div>
          </section>

          <section>
            <h3 className="text-label">{t('project.annotationPage.notesTitle')}</h3>
            <Textarea
              className="mt-3"
              disabled={isReviewMode}
              onChange={(event) => onUpdateDraft(currentStep, { notes: event.currentTarget.value })}
              placeholder={t('project.annotationPage.fields.notesPlaceholder')}
              readOnly={isReviewMode}
              rows={6}
              value={currentDraft.notes}
            />
          </section>
        </CardContent>
      </Card>{' '}
    </aside>
  );
}
