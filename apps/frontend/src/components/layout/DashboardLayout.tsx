import { useState, type CSSProperties, type ReactNode } from 'react';
import { AppSidebar } from '@/components/sidebar/app-sidebar';
import { SiteHeader } from '@/components/site-header';
import { SidebarProvider } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

const SIDEBAR_STATE_STORAGE_KEY = 'project_starter_sidebar_pinned';
const shellVars = {
  '--sidebar-width': 'calc(var(--spacing) * 64)',
  '--header-height': 'calc(var(--spacing) * 14)',
} as CSSProperties;

export function DashboardLayout({ children }: { children: ReactNode }) {
  const [isPinned, setIsPinned] = useState(() => {
    try { return localStorage.getItem(SIDEBAR_STATE_STORAGE_KEY) === 'true'; }
    catch { return false; }
  });
  function togglePin() {
    const next = !isPinned;
    setIsPinned(next);
    try { localStorage.setItem(SIDEBAR_STATE_STORAGE_KEY, String(next)); } catch { /* In-memory preference still works. */ }
  }
  return (
    <SidebarProvider defaultOpen={false} style={shellVars} className="flex h-dvh w-full overflow-hidden">
      <AppSidebar isPinned={isPinned} />
      <div className={cn('flex min-w-0 flex-1 flex-col overflow-hidden transition-all duration-300 ease-in-out', isPinned ? 'md:pl-64' : 'md:pl-16')}>
        <SiteHeader isPinned={isPinned} onTogglePin={togglePin} />
        <main id="main-content" className="@container/main flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden" tabIndex={-1}>
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
