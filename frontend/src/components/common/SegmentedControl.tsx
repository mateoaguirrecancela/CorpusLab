import { useLayoutEffect, useRef } from 'react';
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
  const groupRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);

  // Each option is as wide as its text, so the highlight has to copy the place of the selected one.
  useLayoutEffect(() => {
    const group = groupRef.current;
    const highlight = highlightRef.current;
    if (!group || !highlight) {
      return;
    }

    const placeHighlight = () => {
      const selected = group.querySelector<HTMLElement>('[aria-pressed="true"]');
      // The first time it goes straight to its place, instead of sliding in when the page opens.
      highlight.style.transitionDuration = highlight.style.width ? '' : '0s';
      highlight.style.translate = `${selected?.offsetLeft ?? 0}px`;
      highlight.style.width = `${selected?.offsetWidth ?? 0}px`;
    };
    placeHighlight();
    const observer = new ResizeObserver(placeHighlight);
    observer.observe(group);
    group.querySelectorAll('button').forEach((option) => observer.observe(option));

    return () => observer.disconnect();
  }, [value]);

  return (
    <div
      aria-label={label}
      className={cn('relative inline-flex h-11 rounded-full bg-accent p-0.75 md:h-9', className)}
      ref={groupRef}
      role="group"
    >
      <span
        aria-hidden
        className="absolute inset-y-0.75 left-0 rounded-full bg-thumb shadow-sm transition-[translate,width] duration-200 ease-out motion-reduce:transition-none"
        ref={highlightRef}
      />
      {options.map((option) => (
        <button
          aria-pressed={option.value === value}
          className="relative flex-1 cursor-pointer rounded-full px-3.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:text-foreground max-md:px-2 max-md:text-xs"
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
