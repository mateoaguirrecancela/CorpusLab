import { Outlet } from 'react-router';
import { AppHeader } from '@/components/layout/AppHeader';
import { MobileNavigation } from '@/components/layout/AppNavigation';
import { useAppShellStore } from '@/components/layout/useAppShellStore';
import { cn } from '@/shared/utils/cn';

export default function AppShell() {
  const { isMobileNavigationHidden, isSidebarCollapsed, toggleSidebar } = useAppShellStore();

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader isSidebarCollapsed={isSidebarCollapsed} onToggleSidebar={toggleSidebar} />

      <main
        className={cn(
          'min-w-0 flex-1 md:pb-0 md:transition-[margin] md:duration-200',
          isSidebarCollapsed ? 'md:ml-17.5' : 'md:ml-63.5',
          !isMobileNavigationHidden && 'pb-[calc(6rem+env(safe-area-inset-bottom))]',
        )}
      >
        <Outlet />
      </main>

      {!isMobileNavigationHidden && <MobileNavigation />}
    </div>
  );
}
