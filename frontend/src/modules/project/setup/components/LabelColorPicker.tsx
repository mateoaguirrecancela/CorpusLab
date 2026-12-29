import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { LABEL_COLOR_PALETTE } from '@/modules/project/setup/constants/labelColorPalette';
import { cn } from '@/shared/utils/cn';

type LabelColorPickerProps = Readonly<{
  color: string;
  labelName: string;
  onColorChange: (color: string) => void;
}>;

export function LabelColorPicker({ color, labelName, onColorChange }: LabelColorPickerProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover onOpenChange={setIsOpen} open={isOpen}>
      <PopoverTrigger
        aria-label={t('project.create.labelColorOf', { name: labelName })}
        className="grid size-9 shrink-0 place-items-center rounded-md outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50"
        title={t('project.create.labelColor')}
      >
        <span className="size-3.5 rounded-full" style={{ backgroundColor: color }} />
      </PopoverTrigger>

      <PopoverContent align="start" className="grid w-auto grid-cols-6 gap-1 p-2">
        {LABEL_COLOR_PALETTE.map((option, index) => {
          const isSelected = option.toLowerCase() === color.toLowerCase();

          return (
            <button
              aria-label={t('project.create.labelColorOption', { number: index + 1 })}
              aria-pressed={isSelected}
              className={cn(
                'grid size-9 place-items-center rounded-md outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50',
                isSelected && 'bg-accent ring-2 ring-link ring-inset',
              )}
              key={option}
              onClick={() => {
                onColorChange(option);
                setIsOpen(false);
              }}
              type="button"
            >
              <span className="size-4.5 rounded-full" style={{ backgroundColor: option }} />
            </button>
          );
        })}
      </PopoverContent>
    </Popover>
  );
}
