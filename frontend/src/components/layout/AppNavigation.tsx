import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { matchPath, NavLink, useLocation } from 'react-router';
import {
  SIDEBAR_ITEM_CLASS_NAME,
  SIDEBAR_LABEL_CLASS_NAME,
} from '@/components/layout/navigationStyles';
import { APP_NAVIGATION_ITEMS } from '@/shared/constants/appNavigation';
import { cn } from '@/shared/utils/cn';

type SidebarNavigationProps = Readonly<{
  isCollapsed: boolean;
}>;

/** Main navigation inside the side menu. */
export function SidebarNavigation({ isCollapsed }: SidebarNavigationProps) {
  const { t } = useTranslation();

  return (
    <nav aria-label={t('common.aria.mainNavigation')} className="hidden flex-col gap-0.5 md:flex">
      {APP_NAVIGATION_ITEMS.map(({ icon: Icon, key, to }) => {
        const label = t(`home.nav.${key}`);

        return (
          <NavLink
            className={SIDEBAR_ITEM_CLASS_NAME}
            end={to === '/home'}
            key={key}
            title={isCollapsed ? label : undefined}
            to={to}
          >
            <Icon aria-hidden />
            <span className={cn(SIDEBAR_LABEL_CLASS_NAME, isCollapsed && 'md:opacity-0')}>
              {label}
            </span>
          </NavLink>
        );
      })}
    </nav>
  );
}

/** Main navigation on mobile: a glass bar at the bottom of the screen. */
export function MobileNavigation() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const currentIndex = APP_NAVIGATION_ITEMS.findIndex(({ to }) =>
    matchPath({ end: to === '/home', path: to }, pathname),
  );
  const isInSection = currentIndex >= 0;
  // On other pages, such as the profile, the highlight fades out where it was.
  const [highlightedIndex, setHighlightedIndex] = useState(Math.max(currentIndex, 0));
  if (isInSection && currentIndex !== highlightedIndex) {
    setHighlightedIndex(currentIndex);
  }

  return (
    <nav
      aria-label={t('common.aria.mainNavigation')}
      className="fixed inset-x-3.5 bottom-[calc(0.875rem+env(safe-area-inset-bottom))] z-40 grid grid-cols-3 rounded-full glass-bar p-1.25 md:hidden"
    >
      {/* Takes the first column, and moves as many times its own width as columns there are. */}
      <span
        aria-hidden
        className={cn(
          'absolute inset-0 col-start-1 col-end-2 row-start-1 row-end-2 rounded-full bg-accent transition duration-250 ease-out motion-reduce:transition-none',
          !isInSection && 'opacity-0',
        )}
        style={{ translate: `${highlightedIndex * 100}%` }}
      />
      {APP_NAVIGATION_ITEMS.map(({ icon: Icon, key, shortKey, to }) => (
        <NavLink
          className="relative flex h-13.5 flex-col items-center justify-center gap-0.5 rounded-full text-xs font-medium text-muted-foreground transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:font-semibold aria-[current=page]:text-glass-bar-active"
          end={to === '/home'}
          key={key}
          to={to}
        >
          <Icon aria-hidden className="size-5.5" />
          {t(`home.nav.${shortKey}`)}
        </NavLink>
      ))}
    </nav>
  );
}
