import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useSidebar } from '@/components/ui/sidebar';
import { ThemeAccentPicker } from '@/components/theme-accent-picker';
import { titleForPath } from '@/components/sidebar/sidebar-items';
import { appConfig } from '@/config/app';

export function SiteHeader({ isPinned, onTogglePin }: { isPinned: boolean; onTogglePin: () => void }) {
  const { pathname } = useLocation();
  const { isMobile, setOpenMobile } = useSidebar();
  const label = isMobile ? 'Open navigation' : isPinned ? 'Unpin sidebar' : 'Pin sidebar';
  return (
    <header className="z-40 flex h-14 shrink-0 items-center justify-between border-b border-border/40 bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/80 sm:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2 lg:gap-3">
        <Button type="button" variant="ghost" size="icon" className="-ml-1 shrink-0" title={label} aria-label={label} onClick={() => isMobile ? setOpenMobile(true) : onTogglePin()}>
          {isMobile ? <Menu className="size-4" /> : isPinned ? <PanelLeftClose className="size-4" /> : <PanelLeftOpen className="size-4" />}
        </Button>
        <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-4" />
        <h1 className="truncate text-base font-medium">{titleForPath(pathname)}</h1>
        <div className="ml-auto flex shrink-0 items-center gap-3 text-sm">
          <ThemeAccentPicker />
          <span className="hidden rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary sm:inline-flex">Starter workspace</span>
          <span className="hidden text-muted-foreground sm:inline">v{appConfig.version}</span>
        </div>
      </div>
    </header>
  );
}
