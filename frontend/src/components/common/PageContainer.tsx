import { type ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

type PageContainerProps = {
  children: ReactNode;
  className?: string;
};

export function PageContainer({ children, className }: Readonly<PageContainerProps>) {
  return (
    <section
      className={cn(
        'mx-auto w-full max-w-7xl space-y-4 px-3.5 pt-2 pb-6 md:px-8 md:py-8',
        className,
      )}
    >
      {children}
    </section>
  );
}
