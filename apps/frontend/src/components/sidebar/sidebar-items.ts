import { Blocks, File, Layers, Settings2, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type SidebarNavItem = { title: string; href: string; icon: LucideIcon };
export type SidebarNavGroup = { title: string; icon: LucideIcon; items: SidebarNavItem[] };

export function isItemActive(activePath: string, href: string) {
  const base = href.split('?')[0];
  return activePath === base || activePath.startsWith(`${base}/`);
}

export const sidebarNavigation: SidebarNavGroup[] = [
  {
    title: 'Starter', icon: Layers,
    items: [
      { title: 'Components', href: '/components', icon: Blocks },
      { title: 'Blank page', href: '/blank', icon: File },
    ],
  },
];

export const workspaceItems: SidebarNavItem[] = [
  { title: 'Workspaces', href: '/workspaces', icon: Users },
  { title: 'Settings', href: '/settings', icon: Settings2 },
];

export function titleForPath(pathname: string) {
  const accountTitles: Record<string, string> = {
    '/signup': 'Create account',
    '/forgot-password': 'Password recovery',
    '/reset-password': 'Reset password',
    '/join': 'Workspace invitation',
  };
  if (accountTitles[pathname]) return accountTitles[pathname];
  if (pathname === '/dashboard') return 'Dashboard';
  return [...sidebarNavigation.flatMap(group => group.items), ...workspaceItems]
    .find(item => isItemActive(pathname, item.href))?.title ?? 'Page not found';
}
