import * as React from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';
import { FIELD_BOX, FIELD_HEIGHT } from '@/components/ui/fieldStyles';
import { cn } from '@/shared/utils/cn';

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        FIELD_BOX,
        FIELD_HEIGHT,
        'py-1 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground disabled:pointer-events-none disabled:bg-muted',
        className,
      )}
      {...props}
    />
  );
}

export { Input };
