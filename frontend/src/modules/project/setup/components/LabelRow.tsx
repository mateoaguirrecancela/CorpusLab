import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { LabelColorPicker } from '@/modules/project/setup/components/LabelColorPicker';
import { type ProjectSetupLabel } from '@/modules/project/shared/types/project';

type LabelRowProps = Readonly<{
  label: ProjectSetupLabel;
  onChange: (changes: Partial<ProjectSetupLabel>) => void;
  onRemove: () => void;
}>;

/** Label that is edited in place. */
export function LabelRow({ label, onChange, onRemove }: LabelRowProps) {
  const { t } = useTranslation();

  return (
    <li className="flex h-11 items-center md:h-9 rounded-lg bg-card pr-1 shadow-outline has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-link has-[input:focus-visible]:ring-inset">
      {label.color !== null && (
        <span className="-mr-2 pl-1">
          <LabelColorPicker
            color={label.color}
            labelName={label.name}
            onColorChange={(color) => onChange({ color })}
          />
        </span>
      )}
      <input
        aria-label={t('project.create.labelName')}
        className="h-full min-w-0 flex-1 bg-transparent px-3 text-base font-medium outline-none md:text-sm"
        maxLength={128}
        onChange={(event) => onChange({ name: event.currentTarget.value })}
        value={label.name}
      />
      <Button
        aria-label={t('project.create.removeLabelNamed', { name: label.name })}
        onClick={onRemove}
        size="icon-sm"
        title={t('project.create.removeLabel')}
        type="button"
        variant="ghost"
      >
        <X className="size-4" />
      </Button>
    </li>
  );
}
