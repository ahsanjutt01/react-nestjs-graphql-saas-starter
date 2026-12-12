import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { NavUser } from '@/components/nav-user';
import { SidebarGroup } from '@/components/sidebar/sidebar-group';
import {
  isItemActive,
  sidebarNavigation,
  workspaceItems,
} from '@/components/sidebar/sidebar-items';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useSidebar } from '@/components/ui/sidebar';
import { appConfig } from '@/config/app';
import { cn } from '@/lib/utils';
import { LayoutDashboard, ShoppingBag } from 'lucide-react';

interface AppSidebarProps {
  isPinned: boolean;
}

export function AppSidebar({ isPinned }: AppSidebarProps) {
  const { isMobile, openMobile, setOpenMobile } = useSidebar();
  const { pathname } = useLocation();
  const [isHovered, setIsHovered] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [openGroupId, setOpenGroupId] = useState<string | null>(() => {
    const activeGroup = sidebarNavigation.find((group) =>
      group.items.some((item) => isItemActive(pathname, item.href)),
    );
    return activeGroup?.title ?? null;
  });
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    const activeGroup = sidebarNavigation.find((group) =>
      group.items.some((item) => isItemActive(pathname, item.href)),
    );
    if (activeGroup) {
      setOpenGroupId(activeGroup.title);
    }
  }

  const isExpanded = isPinned || isHovered;

  const groups = sidebarNavigation;
  const workspace = workspaceItems;

  const handleGroupToggle = (title: string) => {
    setOpenGroupId((current) => (current === title ? null : title));
  };

  const handleSubItemNavigate = () => {
    if (!isPinned) {
      setIsHovered(false);
    }
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const sidebarContent = (expanded: boolean) => (
    <div className="flex h-full min-h-0 flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-14 shrink-0 items-center border-b border-border/40 px-4">
        <Link
          to="/dashboard"
          title={appConfig.name}
          onClick={handleSubItemNavigate}
          className={cn('flex items-center', expanded ? 'gap-3' : 'w-full justify-center')}
        >
          <ShoppingBag className="size-5 shrink-0" aria-hidden="true" />
          <span
            className={cn(
              'overflow-hidden text-lg font-semibold whitespace-nowrap transition-[max-width,opacity] duration-300 ease-in-out',
              expanded ? 'max-w-40 opacity-100' : 'max-w-0 opacity-0',
            )}
          >
            {appConfig.name}
          </span>
        </Link>
      </div>

      <div className="shrink-0 pt-3 pb-2">
        <Link
          to="/dashboard"
          title="Dashboard"
          onClick={handleSubItemNavigate}
          className={cn(
            'flex h-9 w-full items-center rounded-md px-3 text-sm font-medium transition-colors',
            !expanded ? 'justify-center' : 'justify-start',
            isItemActive(pathname, '/dashboard')
              ? 'border-r-2 border-primary bg-primary/10 font-medium text-primary'
              : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
          )}
        >
          <LayoutDashboard className="size-5 shrink-0" aria-hidden="true" />
          <span
            className={cn(
              'overflow-hidden text-left whitespace-nowrap transition-[max-width,opacity] duration-300 ease-in-out',
              expanded ? 'ml-3 max-w-40 opacity-100' : 'max-w-0 opacity-0',
            )}
          >
            Dashboard
          </span>
        </Link>
      </div>

      <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto overflow-x-hidden py-2">
        {groups.map((group) => (
          <SidebarGroup
            key={group.title}
            group={group}
            isSidebarExpanded={expanded}
            isOpen={openGroupId === group.title}
            onToggle={() => handleGroupToggle(group.title)}
            onNavigate={handleSubItemNavigate}
            activePath={pathname}
          />
        ))}
      </div>

      {workspace.length > 0 && (
        <div className="shrink-0 border-t border-sidebar-border px-3 pt-2 pb-2">
          <p
            className={cn(
              'overflow-hidden text-xs font-semibold tracking-wider uppercase whitespace-nowrap text-sidebar-foreground/40 transition-[max-width,opacity] duration-300 ease-in-out',
              expanded ? 'mb-1.5 max-w-40 opacity-100' : 'max-w-0 opacity-0',
            )}
          >
            Workspace
          </p>
          <ul className="space-y-0.5">
            {workspace.map((item) => {
              const ItemIcon = item.icon;
              const active = isItemActive(pathname, item.href);
              return (
                <li key={item.href + item.title}>
                  <Link
                    to={item.href}
                    title={item.title}
                    onClick={handleSubItemNavigate}
                    className={cn(
                      'flex h-8 w-full items-center rounded-md text-sm transition-colors',
                      !expanded ? 'justify-center px-0' : 'px-1',
                      active
                        ? 'border-r-2 border-primary bg-primary/10 font-semibold text-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                    )}
                  >
                    <ItemIcon className="size-4 shrink-0" aria-hidden="true" />
                    <span
                      className={cn(
                        'overflow-hidden text-left whitespace-nowrap transition-[max-width,opacity] duration-300 ease-in-out',
                        expanded ? 'ml-3 max-w-40 opacity-100' : 'max-w-0 opacity-0',
                      )}
                    >
                      {item.title}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="shrink-0 border-t border-sidebar-border p-2">
        <NavUser
          expanded={expanded}
          onNavigate={handleSubItemNavigate}
          open={isUserMenuOpen}
          onOpenChange={setIsUserMenuOpen}
        />
      </div>
    </div>
  );

  return (
    <>
      {!isMobile && <aside
        aria-label="Main navigation"
        data-slot="app-sidebar"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          if (!isUserMenuOpen) {
            setIsHovered(false);
          }
        }}
        className={cn(
          'fixed top-0 left-0 z-50 hidden md:flex h-full flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-all duration-300 ease-in-out',
          isExpanded ? 'w-64 shadow-2xl' : 'w-16 shadow-none',
        )}
      >
        {sidebarContent(isExpanded)}
      </aside>}

      {isMobile && (
        <Sheet open={openMobile} onOpenChange={setOpenMobile}>
          <SheetContent side="left" className="w-72 gap-0 p-0 sm:max-w-72" >
            <SheetHeader className="sr-only">
              <SheetTitle>Sidebar</SheetTitle>
            </SheetHeader>
            {sidebarContent(true)}
          </SheetContent>
        </Sheet>
      )}
    </>
  );
}