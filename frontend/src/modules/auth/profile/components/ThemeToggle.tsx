import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const { t } = useTranslation();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const label = isDark ? t('home.profile.switchToLight') : t('home.profile.switchToDark');

  const toggleTheme = () => {
    const applyTheme = () => setTheme(isDark ? 'light' : 'dark');

    // Without View Transitions support, or with reduced motion, the theme changes at once.
    if (
      !document.startViewTransition ||
      globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      applyTheme();
      return;
    }

    // The browser captures the new state right after this callback, so React must render in it.
    document.startViewTransition(() => flushSync(applyTheme));
  };

  return (
    <Button
      aria-label={label}
      className="size-10"
      onClick={toggleTheme}
      size="icon"
      title={label}
      type="button"
      variant="secondaryAction"
    >
      {isDark ? <Sun aria-hidden className="size-5" /> : <Moon aria-hidden className="size-5" />}
    </Button>
  );
}
