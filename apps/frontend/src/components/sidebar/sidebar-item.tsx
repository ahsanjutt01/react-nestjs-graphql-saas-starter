import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { isItemActive, type SidebarNavItem } from './sidebar-items';

interface SidebarItemProps {
  item: SidebarNavItem;
  activePath: string;
  onNavigate: () => void;
}

export function SidebarItem({ item, activePath, onNavigate }: SidebarItemProps) {
  const active = isItemActive(activePath, item.href);
  const ItemIcon = item.icon;

  return (
    <Link
      to={item.href}
      onClick={onNavigate}
      className={cn(
        'flex h-8 items-center rounded-md pl-8 pr-3 text-sm transition-colors',
        active
          ? 'border-r-2 border-primary bg-primary/10 font-semibold text-primary'
          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
      )}
    >
      <ItemIcon className="mr-3 size-4 shrink-0" aria-hidden="true" />
      <span className="truncate">{item.title}</span>
    </Link>
  );
}