import { type LucideIcon, CircleCheck, ListChecks, Highlighter, WrapText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/utils/cn';
import { type ProjectType } from '@/modules/project/shared/types/project';

interface ProjectTypeOption {
  type: ProjectType;
  icon: LucideIcon;
  titleKey: string;
}

const PROJECT_TYPES: ProjectTypeOption[] = [
  {
    type: 'TEXT_CLASSIFICATION_SIMPLE',
    icon: CircleCheck,
    titleKey: 'project.create.projectTypes.textClassificationSimple',
  },
  {
    type: 'TEXT_CLASSIFICATION_MULTILABEL',
    icon: ListChecks,
    titleKey: 'project.create.projectTypes.textClassificationMultiLabel',
  },
  {
    type: 'NER',
    icon: Highlighter,
    titleKey: 'project.create.projectTypes.ner',
  },
  {
    type: 'SEQ2SEQ',
    icon: WrapText,
    titleKey: 'project.create.projectTypes.seq2seq',
  },
];

type ProjectTypeSelectorProps = Readonly<{
  value: ProjectType;
  onChange: (value: ProjectType) => void;
  disabledTypes?: ProjectType[];
}>;

export function ProjectTypeSelector({
  value,
  onChange,
  disabledTypes = [],
}: ProjectTypeSelectorProps) {
  const { t } = useTranslation();

  return (
    <div
      aria-label={t('project.create.projectTypeLabel')}
      className="grid grid-cols-1 gap-2 sm:grid-cols-2"
      role="group"
    >
      {PROJECT_TYPES.map((option) => {
        const isSelected = value === option.type;
        const isDisabled = disabledTypes.includes(option.type);
        const Icon = option.icon;

        return (
          <button
            aria-pressed={isSelected}
            key={option.type}
            className={cn(
              'flex min-h-16 items-center gap-3 rounded-lg p-3 text-left transition-colors outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring/50 disabled:cursor-not-allowed',
              isSelected ? 'bg-secondary ring-2 ring-link ring-inset' : 'shadow-outline',
              !isSelected && !isDisabled && 'bg-card hover:bg-muted',
            )}
            disabled={isDisabled}
            onClick={() => onChange(option.type)}
            type="button"
          >
            <span
              className={cn(
                'grid size-10 shrink-0 place-items-center rounded-md',
                isSelected
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-accent text-muted-foreground',
                isDisabled && 'opacity-40',
              )}
            >
              <Icon aria-hidden className="size-4.5" />
            </span>

            <span className="min-w-0 text-sm font-semibold">
              <span className={cn(isDisabled && 'opacity-40')}>{t(option.titleKey)}</span>
              {isDisabled && (
                <span className="block font-normal text-muted-foreground">
                  {t('project.create.nerDatasetIncompatibleHint')}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
