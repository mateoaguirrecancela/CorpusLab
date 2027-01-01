import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';

export function ThemeMenuItem() {
  const { t } = useTranslation();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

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
    <DropdownMenuItem closeOnClick={false} onClick={toggleTheme}>
      {isDark ? <Sun aria-hidden /> : <Moon aria-hidden />}
      {isDark ? t('common.actions.lightMode') : t('common.actions.darkMode')}
    </DropdownMenuItem>
  );
}
