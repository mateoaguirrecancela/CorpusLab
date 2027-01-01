import { Folder, LayoutGrid, Users, type LucideIcon } from 'lucide-react';

export type AppNavigationItem = {
  key: string;
  /** Translation used where the full name does not fit, as in the mobile bar. */
  shortKey: string;
  to: string;
  icon: LucideIcon;
};

export const APP_NAVIGATION_ITEMS: AppNavigationItem[] = [
  { key: 'dashboard', shortKey: 'dashboard', to: '/home', icon: LayoutGrid },
  {
    key: 'researchGroups',
    shortKey: 'researchGroupsShort',
    to: '/home/research-groups',
    icon: Users,
  },
  { key: 'projects', shortKey: 'projects', to: '/home/projects', icon: Folder },
];
