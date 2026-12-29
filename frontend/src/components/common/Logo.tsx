import { useId } from 'react';
import { cn } from '@/shared/utils/cn';

const NODES = [
  [44.9, 20.1],
  [27.7, 17.4],
  [18.2, 32.0],
  [27.7, 46.6],
  [44.9, 43.9],
];

type LogoProps = Readonly<{ className?: string }>;

/** App symbol: a small network drawn as a C. Decorative, so the app name must go next to it. */
export function Logo({ className }: LogoProps) {
  const gradientId = useId();

  return (
    <svg aria-hidden className={cn('size-7 shrink-0', className)} viewBox="0 0 64 64">
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#6A5CFF" />
          <stop offset="1" stopColor="#3A2AE8" />
        </linearGradient>
      </defs>
      <rect fill={`url(#${gradientId})`} height="64" rx="15" width="64" />
      <polyline
        fill="none"
        points={NODES.join(' ')}
        stroke="#fff"
        strokeLinejoin="round"
        strokeWidth="4.8"
      />
      {NODES.map(([cx, cy]) => (
        <circle cx={cx} cy={cy} fill="#fff" key={`${cx}-${cy}`} r="5.4" />
      ))}
    </svg>
  );
}
