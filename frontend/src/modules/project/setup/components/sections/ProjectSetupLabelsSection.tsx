import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { LabelColorPicker } from '@/modules/project/setup/components/LabelColorPicker';
import { LabelRow } from '@/modules/project/setup/components/LabelRow';
import { type ProjectSetupLabelEditor } from '@/modules/project/setup/hooks/useProjectSetupLabelEditor';
import { type ProjectSetupLabel } from '@/modules/project/shared/types/project';
import { cn } from '@/shared/utils/cn';

type ProjectSetupLabelsSectionProps = Readonly<{
  canUseCsvColumnsAsLabels: boolean;
  labelEditor: ProjectSetupLabelEditor;
  labels: ProjectSetupLabel[];
  onUseCsvColumnsAsLabelsChange: (checked: boolean) => void;
  shouldShowClassificationLabelMinError: boolean;
  useCsvColumnsAsLabels: boolean;
}>;

export function ProjectSetupLabelsSection({
  canUseCsvColumnsAsLabels,
  labelEditor,
  labels,
  onUseCsvColumnsAsLabelsChange,
  shouldShowClassificationLabelMinError,
  useCsvColumnsAsLabels,
}: ProjectSetupLabelsSectionProps) {
  const { t } = useTranslation();

  return (
    <section className="space-y-2">
      <div className="flex min-h-9 items-center justify-between gap-3">
        <h3 className="text-sm font-medium" id="project-setup-labels">
          {t('project.create.labelsSectionTitle')}
        </h3>

        {canUseCsvColumnsAsLabels && (
          <SegmentedControl
            label={t('project.create.labelsSource')}
            onValueChange={(value) => onUseCsvColumnsAsLabelsChange(value === 'CSV')}
            options={[
              { label: t('project.create.labelsCustom'), value: 'CUSTOM' },
              { label: t('project.create.labelsFromCsv'), value: 'CSV' },
            ]}
            value={useCsvColumnsAsLabels ? 'CSV' : 'CUSTOM'}
          />
        )}
      </div>

      {useCsvColumnsAsLabels ? (
        <CsvColumnLabels labelEditor={labelEditor} labels={labels} />
      ) : (
        <CustomLabels labelEditor={labelEditor} labels={labels} />
      )}

      {useCsvColumnsAsLabels && labelEditor.hasDuplicatedLabels && (
        <FieldError>{t('project.create.labelsDuplicateError')}</FieldError>
      )}

      {shouldShowClassificationLabelMinError && (
        <FieldError>{t('project.create.labelsMinCountError')}</FieldError>
      )}
    </section>
  );
}

type LabelsProps = Pick<ProjectSetupLabelsSectionProps, 'labelEditor' | 'labels'>;

function CustomLabels({ labelEditor, labels }: LabelsProps) {
  const { t } = useTranslation();

  return (
    <>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          labelEditor.addLabel();
        }}
      >
        <Input
          aria-invalid={labelEditor.hasDuplicatedLabels}
          aria-labelledby="project-setup-labels"
          autoComplete="off"
          maxLength={128}
          onChange={(event) => labelEditor.setDraftLabelName(event.currentTarget.value)}
          value={labelEditor.draftLabelName}
        />
        <Button
          className="md:h-10"
          disabled={!labelEditor.canAddLabel}
          type="submit"
          variant="outline"
        >
          <Plus />
          {t('project.create.addLabel')}
        </Button>
      </form>

      {labelEditor.hasDuplicatedLabels && (
        <FieldError>{t('project.create.labelsDuplicateError')}</FieldError>
      )}

      {labels.length > 0 && (
        <ul className="grid grid-cols-2 gap-1.5">
          {labels.map((label, index) => (
            <LabelRow
              // The name changes while it is being edited, so it cannot be the key.
              key={index}
              label={label}
              onChange={(changes) => labelEditor.changeLabelAt(index, changes)}
              onRemove={() => labelEditor.removeLabelAt(index)}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function CsvColumnLabels({ labelEditor, labels }: LabelsProps) {
  return (
    <ul className="grid grid-cols-2 gap-1.5">
      {labelEditor.csvColumns.map((column) => {
        const labelIndex = labels.findIndex((label) => label.name === column);
        const color = labels[labelIndex]?.color;

        return (
          <li
            className={cn(
              'flex min-h-11 items-center rounded-lg pr-1',
              labelIndex >= 0 ? 'bg-secondary ring ring-link ring-inset' : 'bg-card shadow-outline',
            )}
            key={column}
          >
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 py-2 pl-3 text-sm font-medium">
              <Checkbox
                checked={labelIndex >= 0}
                onCheckedChange={() => labelEditor.toggleCsvColumn(column)}
              />
              <span className="truncate">{column}</span>
            </label>
            {color && (
              <LabelColorPicker
                color={color}
                labelName={column}
                onColorChange={(nextColor) =>
                  labelEditor.changeLabelAt(labelIndex, { color: nextColor })
                }
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
