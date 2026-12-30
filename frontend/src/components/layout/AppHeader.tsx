import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { LogOut, PanelLeft, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Logo } from '@/components/common/Logo';
import { SidebarNavigation } from '@/components/layout/AppNavigation';
import {
  SIDEBAR_ITEM_CLASS_NAME,
  SIDEBAR_LABEL_CLASS_NAME,
} from '@/components/layout/navigationStyles';
import { ThemeMenuItem } from '@/components/layout/ThemeMenuItem';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAppShellStore } from '@/components/layout/useAppShellStore';
import { cn } from '@/shared/utils/cn';
import { getUserInitials } from '@/shared/utils/user';
import { useProfileQuery } from '@/modules/auth/hooks/useProfileQuery';
import { getLogoutErrorMessage, logout } from '@/modules/auth/services/authService';
import { clearSession } from '@/modules/auth/services/sessionService';
import { NotificationMenu } from '@/modules/notification/components/NotificationMenu';
import { notificationQueryKeys } from '@/modules/notification/queryKeys';

type AppHeaderProps = Readonly<{
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}>;

/** For what only fits in the unfolded menu: it waits until there is room for it. */
const UNFOLDED_FADE_CLASS_NAME =
  'md:animate-in md:fade-in md:delay-100 md:duration-150 md:fill-mode-both md:motion-reduce:animate-none';

/** Side menu on desktop; on mobile, the top row that goes with the bottom bar. */
export function AppHeader({ isSidebarCollapsed, onToggleSidebar }: AppHeaderProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { data: profile } = useProfileQuery();

  const userLabel = useMemo(() => {
    const firstName = profile?.firstName?.trim() ?? '';
    const lastName = profile?.lastName?.trim() ?? '';

    const fullName = `${firstName} ${lastName}`.trim();
    return fullName.length > 0 ? fullName : t('common.user');
  }, [profile, t]);

  const userInitials = useMemo(() => {
    return getUserInitials(profile ?? {});
  }, [profile]);

  const handleLogout = async () => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);

    // Without a session it would be too late to save.
    const { saveBeforeLogout } = useAppShellStore.getState();
    if (saveBeforeLogout && !(await saveBeforeLogout())) {
      setIsLoggingOut(false);
      return;
    }

    try {
      await logout();
    } catch (error) {
      toast.error(getLogoutErrorMessage(error));
    } finally {
      clearSession(queryClient, [notificationQueryKeys.all]);
      navigate('/auth/login', { replace: true });
      setIsLoggingOut(false);
    }
  };

  const sidebarToggleLabel = isSidebarCollapsed
    ? t('common.aria.expandSidebar')
    : t('common.aria.collapseSidebar');

  return (
    <header
      className={cn(
        'flex items-center justify-between px-3.5 py-2 md:fixed md:inset-y-2.5 md:left-2.5 md:z-30 md:flex-col md:items-stretch md:justify-start md:gap-5 md:rounded-2xl md:glass md:px-2.5 md:py-4 md:transition-[width] md:duration-200 md:motion-reduce:transition-none',
        isSidebarCollapsed ? 'md:w-15' : 'md:w-64',
      )}
    >
      <div className="flex items-center md:h-10 md:shrink-0 md:justify-between">
        <Link
          className={cn(
            'inline-flex items-center gap-2.5 rounded-lg px-1.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
            isSidebarCollapsed && 'md:hidden',
          )}
          to="/home"
        >
          <Logo />
          <span
            className={cn(
              'text-base font-semibold tracking-tight text-foreground',
              UNFOLDED_FADE_CLASS_NAME,
            )}
          >
            {t('common.appName')}
          </span>
        </Link>

        {/* With the menu folded, the logo unfolds it and takes no extra room. */}
        <Button
          aria-expanded={!isSidebarCollapsed}
          aria-label={sidebarToggleLabel}
          className={cn(
            'hidden bg-transparent text-muted-foreground aria-expanded:bg-transparent aria-expanded:text-muted-foreground aria-expanded:hover:bg-accent md:inline-flex',
            isSidebarCollapsed
              ? 'md:size-10 md:rounded-lg md:transition-colors'
              : UNFOLDED_FADE_CLASS_NAME,
          )}
          onClick={onToggleSidebar}
          size="icon"
          title={sidebarToggleLabel}
          type="button"
          variant="ghost"
        >
          {isSidebarCollapsed && (
            <Logo className="group-hover/button:hidden group-focus-visible/button:hidden" />
          )}
          <PanelLeft
            className={cn(
              'size-5',
              isSidebarCollapsed &&
                'hidden group-hover/button:block group-focus-visible/button:block',
            )}
          />
        </Button>
      </div>

      <SidebarNavigation isCollapsed={isSidebarCollapsed} />

      <div className="flex items-center rounded-full glass p-0.75 md:mt-auto md:flex-col md:items-stretch md:gap-0.5 md:rounded-none md:bg-transparent md:p-0 md:shadow-none">
        <NotificationMenu isCollapsed={isSidebarCollapsed} />

        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(
              SIDEBAR_ITEM_CLASS_NAME,
              'justify-center max-md:size-11 max-md:rounded-full max-md:p-0 md:justify-start',
            )}
            title={userLabel}
          >
            <Avatar className="size-8 md:size-7">
              <AvatarFallback variant="own">{userInitials}</AvatarFallback>
            </Avatar>
            <span
              className={cn(
                SIDEBAR_LABEL_CLASS_NAME,
                'text-foreground max-md:sr-only',
                isSidebarCollapsed && 'md:opacity-0',
              )}
            >
              {userLabel}
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="md:w-auto md:max-w-80 md:min-w-60"
            isSheetOnMobile
            side="right"
            sideOffset={16}
          >
            {profile?.email && (
              <p
                className="mb-1.5 truncate border-b px-2.5 pt-1.5 pb-2.5 text-xs text-muted-foreground"
                title={profile.email}
              >
                {profile.email}
              </p>
            )}
            <DropdownMenuItem render={<Link to="/home/profile" />}>
              <User aria-hidden />
              {t('common.actions.viewProfile')}
            </DropdownMenuItem>
            <ThemeMenuItem />
            <DropdownMenuItem
              closeOnClick={false}
              disabled={isLoggingOut}
              onClick={handleLogout}
              variant="destructive"
            >
              <LogOut aria-hidden />
              {isLoggingOut ? t('common.actions.loggingOut') : t('common.actions.logout')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
