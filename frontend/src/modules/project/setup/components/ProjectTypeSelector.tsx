import {
  type LucideIcon,
  CheckCircle2,
  ListChecks,
  Highlighter,
  TextCursorInput,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/utils/cn';
import { type ProjectType } from '@/modules/project/shared/types/project';

interface ProjectTypeOption {
  type: ProjectType;
  icon: LucideIcon;
  titleKey: string;
  descriptionKey: string;
}

const PROJECT_TYPES: ProjectTypeOption[] = [
  {
    type: 'TEXT_CLASSIFICATION_SIMPLE',
    icon: CheckCircle2,
    titleKey: 'project.create.projectTypes.textClassificationSimple',
    descriptionKey: 'project.create.projectTypesDescriptions.textClassificationSimple',
  },
  {
    type: 'TEXT_CLASSIFICATION_MULTILABEL',
    icon: ListChecks,
    titleKey: 'project.create.projectTypes.textClassificationMultiLabel',
    descriptionKey: 'project.create.projectTypesDescriptions.textClassificationMultiLabel',
  },
  {
    type: 'NER',
    icon: Highlighter,
    titleKey: 'project.create.projectTypes.ner',
    descriptionKey: 'project.create.projectTypesDescriptions.ner',
  },
  {
    type: 'SEQ2SEQ',
    icon: TextCursorInput,
    titleKey: 'project.create.projectTypes.seq2seq',
    descriptionKey: 'project.create.projectTypesDescriptions.seq2seq',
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
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {PROJECT_TYPES.map((option) => {
        const isSelected = value === option.type;
        const isDisabled = disabledTypes.includes(option.type);
        const Icon = option.icon;

        return (
          <button
            key={option.type}
            className={cn(
              'flex items-center gap-4 rounded-lg border-2 p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50',
              isSelected ? 'border-primary bg-primary/5' : 'enabled:hover:bg-muted/50',
            )}
            disabled={isDisabled}
            onClick={() => !isDisabled && onChange(option.type)}
            type="button"
          >
            <div
              className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-lg',
                isSelected
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground',
              )}
            >
              <Icon className="size-5" />
            </div>

            <div className="flex flex-col gap-0.5">
              <span className={cn('text-sm font-bold', isSelected && 'text-primary')}>
                {t(option.titleKey)}
              </span>
              <span className="line-clamp-2 text-xs text-muted-foreground">
                {t(option.descriptionKey)}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
