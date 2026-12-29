import { type ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';

type AuthCardProps = {
  title: string;
  children: ReactNode;
  /** For forms with fields side by side. */
  isWide?: boolean;
};

export function AuthCard({ title, children, isWide = false }: Readonly<AuthCardProps>) {
  return (
    <div className={cn('w-full', isWide ? 'max-w-114' : 'max-w-98')}>
      <h1 className="mb-5 text-title md:text-[2rem]">{title}</h1>
      {children}
    </div>
  );
}
