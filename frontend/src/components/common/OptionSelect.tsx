import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export type SelectOption = {
  label: string;
  value: string;
  disabled?: boolean;
};

type OptionSelectProps = Readonly<{
  id?: string;
  options: SelectOption[];
  value: string;
  onValueChange: (value: string) => void;
  autoFocus?: boolean;
  disabled?: boolean;
  required?: boolean;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  'aria-label'?: string;
}>;

/** Select for a list of options. An option with an empty value acts as the placeholder. */
export function OptionSelect({
  options,
  value,
  onValueChange,
  disabled,
  required,
  ...triggerProps
}: OptionSelectProps) {
  // Base UI represents "no selection" with null instead of an empty string.
  const items = options.map((option) => ({ ...option, value: option.value || null }));

  return (
    <Select
      disabled={disabled}
      items={items}
      onValueChange={(nextValue: string | null) => onValueChange(nextValue ?? '')}
      required={required}
      value={value || null}
    >
      <SelectTrigger {...triggerProps}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {items.map((item) => (
            <SelectItem disabled={item.disabled} key={item.value ?? ''} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
