import { cn } from '@/shared/utils/cn';

type IncompleteLogoProps = Readonly<{ className?: string }>;

/**
 * The network of the logo (public/favicon.svg) with a node missing. Decorative.
 * It is not a file because it takes the colour of the text.
 */
export function IncompleteLogo({ className }: IncompleteLogoProps) {
  return (
    <svg
      aria-hidden
      className={cn('shrink-0', className)}
      fill="none"
      stroke="currentColor"
      viewBox="12.8 12 37.5 40"
    >
      <path d="M27.7 17.4L18.2 32L27.7 46.6L44.9 43.9" strokeLinejoin="round" strokeWidth="4.8" />
      <g fill="currentColor" stroke="none">
        <circle cx="27.7" cy="17.4" r="5.4" />
        <circle cx="18.2" cy="32" r="5.4" />
        <circle cx="27.7" cy="46.6" r="5.4" />
        <circle cx="44.9" cy="43.9" r="5.4" />
      </g>
      <circle cx="44.9" cy="20.1" r="4.7" strokeDasharray="2.9 2.02" strokeWidth="1.4" />
    </svg>
  );
}
