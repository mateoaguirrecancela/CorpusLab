import { cva } from 'class-variance-authority';

export const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground shadow-[var(--shadow-primary-action)] hover:bg-primary-strong disabled:bg-secondary',
        outline:
          'border-border bg-surface-base text-primary hover:bg-accent aria-expanded:bg-accent disabled:bg-muted',
        ghost:
          'text-muted-foreground hover:bg-accent hover:text-primary aria-expanded:bg-accent aria-expanded:text-primary',
        destructive:
          'bg-destructive text-white hover:brightness-95 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/15 dark:text-destructive dark:hover:bg-destructive/25',
        link: 'text-link hover:text-link-strong',
        text: 'text-muted-foreground',
      },
      size: {
        default: 'h-10 gap-2 px-4',
        wide: 'h-10 min-w-32 gap-2 px-4',
        sm: "h-9 gap-1.5 px-3 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        auth: 'h-11 w-full gap-2 px-4',
        text: 'h-auto gap-2 p-0',
        'icon-sm': 'size-7',
        icon: 'size-8',
        'icon-lg': 'size-9',
        'icon-xl': 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);
