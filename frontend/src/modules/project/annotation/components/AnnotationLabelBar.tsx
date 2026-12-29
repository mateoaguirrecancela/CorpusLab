import { Check } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/shared/utils/cn';
import { type NerAnnotationEntity } from '@/modules/project/annotation/utils/annotationPageUtils';
import { type ProjectSetupLabel } from '@/modules/project/shared/types/project';

const MAX_LABELS_WITHOUT_SCROLL = 12;

type AnnotationLabelBarProps = Readonly<{
  /** Marked entities, to show how many there are of each label. Only used with `color`. */
  entities?: NerAnnotationEntity[];
  isDisabled: boolean;
  labels: ProjectSetupLabel[];
  marker: 'check' | 'color' | 'radio';
  selectedLabels: string[];
  onSelect: (labelName: string) => void;
}>;

/** Labels of the project as buttons. Mount it once per step: see `labelsSelectedAtStart`. */
export function AnnotationLabelBar({
  entities = [],
  isDisabled,
  labels,
  marker,
  selectedLabels,
  onSelect,
}: AnnotationLabelBarProps) {
  const { t } = useTranslation();
  // Kept from the start of the step so that labels do not move while choosing.
  const [labelsSelectedAtStart] = useState(selectedLabels);
  const hasScroll = labels.length > MAX_LABELS_WITHOUT_SCROLL;
  const orderedLabels = hasScroll
    ? [
        ...labels.filter((label) => labelsSelectedAtStart.includes(label.name)),
        ...labels.filter((label) => !labelsSelectedAtStart.includes(label.name)),
      ]
    : labels;

  return (
    <div className="@container">
      <div
        aria-label={t('project.annotationPage.labelsTitle')}
        className={cn(
          'grid grid-cols-2 gap-1.5 @xl:grid-cols-4',
          hasScroll && '-m-1 max-h-44 overflow-y-auto p-1',
        )}
        role="group"
      >
        {orderedLabels.map((label) => {
          const isSelected = selectedLabels.includes(label.name);
          const count = entities.filter((entity) => entity.label === label.name).length;

          return (
            <button
              aria-pressed={isSelected}
              className={cn(
                'flex h-11 items-center gap-2.5 rounded-[1rem] px-3 text-left text-sm leading-tight font-medium transition-colors outline-none focus-visible:outline-3 focus-visible:outline-ring/50',
                isSelected
                  ? 'bg-secondary ring-1 ring-link ring-inset'
                  : 'bg-card/80 shadow-outline enabled:hover:bg-card',
              )}
              disabled={isDisabled}
              key={label.name}
              onClick={() => onSelect(label.name)}
              title={label.name}
              type="button"
            >
              {marker === 'color' ? (
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full bg-muted-foreground"
                  style={label.color ? { backgroundColor: label.color } : undefined}
                />
              ) : (
                <span
                  aria-hidden
                  className={cn(
                    'grid size-4 shrink-0 place-items-center border border-input text-transparent',
                    marker === 'radio' ? 'rounded-full' : 'rounded-[5px]',
                    isSelected && marker === 'radio' && 'border-5 border-primary bg-white',
                    isSelected &&
                      marker === 'check' &&
                      'border-primary bg-primary text-primary-foreground',
                  )}
                >
                  {marker === 'check' && <Check className="size-3" strokeWidth={3} />}
                </span>
              )}
              <span className="line-clamp-2 min-w-0 flex-1 wrap-anywhere">{label.name}</span>
              {count > 0 && (
                <span className="text-xs font-normal text-muted-foreground tabular-nums">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
