import { type ReactNode } from 'react';

type LoadingSkeletonProps = Readonly<{
  children: ReactNode;
  className?: string;
  /** Read by screen readers instead of the grey shapes. */
  label: string;
}>;

/**
 * Grey shapes in place of what is loading, with its same size so that the page does not move.
 * They wait a moment before appearing: a quick load would only make them flash.
 */
export function LoadingSkeleton({ children, className, label }: LoadingSkeletonProps) {
  return (
    <div role="status">
      <div aria-hidden className="animate-in delay-150 duration-200 fill-mode-both fade-in">
        <div className={className}>{children}</div>
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
