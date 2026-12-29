import { cn } from '@/shared/utils/cn';

type SegmentedControlProps<Value extends string> = Readonly<{
  className?: string;
  label: string;
  onValueChange: (value: Value) => void;
  options: readonly Readonly<{ label: string; value: Value }>[];
  value: Value;
}>;

/** Switches between a few views of the same content. */
export function SegmentedControl<Value extends string>({
  className,
  label,
  onValueChange,
  options,
  value,
}: SegmentedControlProps<Value>) {
  return (
    <div
      aria-label={label}
      className={cn('inline-flex h-11 rounded-full bg-accent p-0.75 md:h-9', className)}
      role="group"
    >
      {options.map((option) => (
        <button
          aria-pressed={option.value === value}
          className="flex-1 cursor-pointer rounded-full px-3.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-thumb aria-pressed:text-foreground aria-pressed:shadow-sm max-md:px-2 max-md:text-[0.8125rem]"
          key={option.value}
          onClick={() => option.value !== value && onValueChange(option.value)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
