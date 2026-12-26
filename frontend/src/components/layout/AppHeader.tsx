import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import corpusLabLogo from '@/assets/corpuslab.webp';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getUserInitials } from '@/shared/utils/user';
import { useProfileQuery } from '@/modules/auth/hooks/useProfileQuery';
import { getLogoutErrorMessage, logout } from '@/modules/auth/services/authService';
import { clearSession } from '@/modules/auth/services/sessionService';
import { NotificationMenu } from '@/modules/notification/components/NotificationMenu';
import { notificationQueryKeys } from '@/modules/notification/queryKeys';

type AppTopbarProps = Readonly<{
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}>;

export function AppHeader({ isSidebarCollapsed, onToggleSidebar }: AppTopbarProps) {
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

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex h-18 items-center border-b border-border bg-surface-header px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <Link className="inline-flex items-center gap-2" to="/home">
          <img
            alt="CorpusLab"
            className="h-10 w-10 rounded-sm object-cover dark:hue-rotate-180 dark:invert"
            src={corpusLabLogo}
          />
          <span className="text-lg font-semibold tracking-tight text-foreground">
            {t('common.appName')}
          </span>
        </Link>

        <Button
          aria-label={
            isSidebarCollapsed ? t('common.aria.expandSidebar') : t('common.aria.collapseSidebar')
          }
          onClick={onToggleSidebar}
          size="icon-lg"
          type="button"
          variant="ghost"
        >
          {isSidebarCollapsed ? (
            <PanelLeftOpen className="size-5" />
          ) : (
            <PanelLeftClose className="size-5" />
          )}
        </Button>
      </div>

      <div className="ml-auto flex items-center justify-end gap-5">
        <NotificationMenu />

        <div className="h-8 w-px bg-border" />

        <DropdownMenu>
          <DropdownMenuTrigger className="group flex cursor-pointer items-center gap-3 rounded-lg px-1 py-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
            <span className="hidden text-right text-sm leading-tight font-semibold text-primary group-hover:underline sm:block">
              {userLabel}
            </span>
            <Avatar size="lg">
              <AvatarFallback>{userInitials}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem render={<Link to="/home/profile" />}>
              {t('common.actions.viewProfile')}
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              closeOnClick={false}
              disabled={isLoggingOut}
              onClick={handleLogout}
              variant="destructive"
            >
              {isLoggingOut ? t('common.actions.loggingOut') : t('common.actions.logout')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
