import { cn } from '@/shared/utils/cn';

type LogoProps = Readonly<{ className?: string }>;

/** App symbol: a small network drawn as a C. Decorative, so the app name must go next to it. */
export function Logo({ className }: LogoProps) {
  return <img alt="" className={cn('size-7 shrink-0', className)} src="/favicon.svg" />;
}
