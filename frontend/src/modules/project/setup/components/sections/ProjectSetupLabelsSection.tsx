import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { FieldError } from '@/components/ui/field';
import { EmptyState } from '@/components/common/EmptyState';
import { LabelRow } from '@/modules/project/setup/components/LabelRow';
import { type ProjectSetupLabel } from '@/modules/project/shared/types/project';

type ProjectSetupLabelsSectionProps = Readonly<{
  canUseCsvColumnsAsLabels: boolean;
  isNerProjectType: boolean;
  labelErrorMessage: string | undefined;
  labels: ProjectSetupLabel[];
  onAddLabel: () => void;
  onEditLabel: (index: number) => void;
  onRemoveLabel: (index: number) => void;
  onUseCsvColumnsAsLabelsChange: (checked: boolean) => void;
  shouldShowClassificationLabelMinError: boolean;
  useCsvColumnsAsLabels: boolean;
}>;

export function ProjectSetupLabelsSection({
  canUseCsvColumnsAsLabels,
  isNerProjectType,
  labelErrorMessage,
  labels,
  onAddLabel,
  onEditLabel,
  onRemoveLabel,
  onUseCsvColumnsAsLabelsChange,
  shouldShowClassificationLabelMinError,
  useCsvColumnsAsLabels,
}: ProjectSetupLabelsSectionProps) {
  const { t } = useTranslation();
  const visibleErrorMessage = shouldShowClassificationLabelMinError
    ? t('project.create.labelsMinCountError')
    : labelErrorMessage;

  return (
    <section>
      <div className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <p className="text-label">{t('project.create.labelsSectionTitle')} *</p>

          <Button onClick={onAddLabel} type="button">
            <Plus />
            {t('project.create.addLabel')}
          </Button>
        </div>

        {canUseCsvColumnsAsLabels && (
          <label
            className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm font-medium"
            htmlFor="create-project-use-csv-columns-as-labels"
          >
            <Checkbox
              checked={useCsvColumnsAsLabels}
              id="create-project-use-csv-columns-as-labels"
              onCheckedChange={onUseCsvColumnsAsLabelsChange}
            />
            {t('project.create.useCsvColumnsAsLabels')}
          </label>
        )}
      </div>

      <div className="mt-4">
        {labels.length === 0 ? (
          <EmptyState>{t('project.create.labelsEmptyState')}</EmptyState>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {labels.map((label, index) => (
              <LabelRow
                editLabelText={t('project.create.editLabel')}
                isNerProjectType={isNerProjectType}
                key={`${label.name}-${index}`}
                label={label}
                onEdit={() => onEditLabel(index)}
                onRemove={() => onRemoveLabel(index)}
                removeLabelText={t('project.create.removeLabel')}
              />
            ))}
          </div>
        )}
      </div>

      <FieldError className="mt-2">{visibleErrorMessage}</FieldError>
    </section>
  );
}
