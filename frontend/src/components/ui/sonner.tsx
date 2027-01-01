import type { CSSProperties } from 'react';
import { useTheme } from 'next-themes';
import { Toaster as Sonner, type ToasterProps } from 'sonner';
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from 'lucide-react';

const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
      className="toaster group"
      // Above the mobile bottom bar.
      mobileOffset={{ bottom: 'calc(6rem + env(safe-area-inset-bottom))' }}
      icons={{
        success: <CircleCheckIcon className="size-5" />,
        info: <InfoIcon className="size-5" />,
        warning: <TriangleAlertIcon className="size-5" />,
        error: <OctagonXIcon className="size-5" />,
        loading: <Loader2Icon className="size-5 animate-spin" />,
      }}
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          '--border-radius': 'var(--radius-xl)',
          '--width': '24rem',
          '--success-bg': 'var(--success)',
          '--success-text': 'var(--popover)',
          '--error-bg': 'var(--destructive)',
          '--error-text': 'var(--popover)',
          fontFamily: 'inherit',
        } as CSSProperties
      }
      toastOptions={{
        classNames: {
          // The styles of Sonner win over the ones of Tailwind, unless they have a "!".
          icon: 'm-0! size-5! *:m-0!',
          toast: 'gap-3! border-0! text-sm! shadow-edge!',
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
