import { type ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

type PageHeaderProps = {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
};

export function PageHeader({ title, subtitle, actions, className }: Readonly<PageHeaderProps>) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-4', className)}>
      <div>
        <h1 className="text-title">{title}</h1>
        {subtitle ? <p className="mt-2 text-lg text-muted-foreground">{subtitle}</p> : null}
      </div>

      {actions ? (
        <div className="flex items-center gap-2 max-md:w-full max-md:*:flex-1">{actions}</div>
      ) : null}
    </div>
  );
}
