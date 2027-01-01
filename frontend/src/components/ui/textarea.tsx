import * as React from 'react';
import { FIELD_BOX } from '@/components/ui/fieldStyles';
import { cn } from '@/shared/utils/cn';

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        FIELD_BOX,
        'flex field-sizing-content max-h-48 min-h-16 py-2 disabled:bg-muted',
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
