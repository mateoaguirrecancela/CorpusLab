import { type ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { Empty, EmptyDescription } from '@/components/ui/empty';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/shared/utils/cn';

type EmptyStateProps = Readonly<{
  /** Draws a box with the message centred, to hold the place of a chart or document. */
  boxed?: boolean;
  children: ReactNode;
  className?: string;
  status?: 'empty' | 'error' | 'loading';
}>;

/** Message shown in place of some content while it loads, fails or has nothing to show. */
export function EmptyState({
  boxed = false,
  children,
  className,
  status = 'empty',
}: EmptyStateProps) {
  return (
    <Empty className={cn(boxed ? 'border' : 'items-start p-0 text-left', className)}>
      <EmptyDescription
        className={cn(
          'flex items-center gap-2',
          status === 'error' && 'text-destructive',
          status === 'error' && boxed && 'flex-col',
        )}
        role={status === 'error' ? 'alert' : undefined}
      >
        {status === 'loading' && <Spinner aria-hidden />}
        {status === 'error' && <CircleAlert aria-hidden className="size-4 shrink-0" />}
        {children}
      </EmptyDescription>
    </Empty>
  );
}
