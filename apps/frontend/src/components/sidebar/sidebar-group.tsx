import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SidebarItem } from './sidebar-item';
import { isItemActive, type SidebarNavGroup } from './sidebar-items';

interface SidebarGroupProps {
  group: SidebarNavGroup;
  isSidebarExpanded: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onNavigate: () => void;
  activePath: string;
}

export function SidebarGroup({
  group,
  isSidebarExpanded,
  isOpen,
  onToggle,
  onNavigate,
  activePath,
}: SidebarGroupProps) {
  const isGroupActive = group.items.some((item) => isItemActive(activePath, item.href));
  const GroupIcon = group.icon;

  return (
    <div className="shrink-0">
      <button
        type="button"
        title={group.title}
        aria-expanded={isOpen}
        onClick={onToggle}
        className={cn(
          'flex h-9 w-full cursor-pointer items-center rounded-md px-3 text-sm font-medium transition-colors',
          !isSidebarExpanded ? 'justify-center' : 'justify-start',
          !isSidebarExpanded && isGroupActive
            ? 'border-r-2 border-primary bg-primary/10 text-primary'
            : isGroupActive
              ? 'text-primary'
              : 'text-foreground hover:bg-accent hover:text-accent-foreground',
        )}
      >
        <GroupIcon className="size-5 shrink-0" aria-hidden="true" />
        <span
          className={cn(
            'overflow-hidden text-left whitespace-nowrap transition-[max-width,opacity] duration-300 ease-in-out',
            isSidebarExpanded ? 'ml-3 max-w-52 opacity-100' : 'max-w-0 opacity-0',
          )}
        >
          {group.title}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'size-4 shrink-0 overflow-hidden transition-all duration-200 ease-in-out',
            isSidebarExpanded ? 'ml-auto max-w-4 opacity-100' : 'max-w-0 opacity-0',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      <div
        className={cn(
          'grid transition-all duration-300 ease-in-out',
          isOpen && isSidebarExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="overflow-hidden" inert={!isOpen || !isSidebarExpanded}>
          <ul className="space-y-0.5 pt-0.5 pb-1">
            {group.items.map((item) => (
              <li key={item.href + item.title}>
                <SidebarItem item={item} activePath={activePath} onNavigate={onNavigate} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}