import { useNavigate } from 'react-router-dom';
import { EllipsisVertical, Settings2 } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { appConfig } from '@/config/app';

export function NavUser({ expanded, open, onOpenChange, onNavigate }: {
  expanded: boolean; open: boolean; onOpenChange: (open: boolean) => void; onNavigate: () => void;
}) {
  const navigate = useNavigate();
  return (
    <SidebarMenu><SidebarMenuItem>
      <DropdownMenu modal={false} open={open} onOpenChange={onOpenChange}>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton size="lg" aria-label="Workspace menu" className="data-[state=open]:bg-sidebar-accent">
            <Avatar className="h-8 w-8 shrink-0 rounded-lg">
              <AvatarFallback className="rounded-lg">{appConfig.profile.initials}</AvatarFallback>
            </Avatar>
            {expanded && <>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{appConfig.profile.name}</span>
                <span className="truncate text-xs text-muted-foreground">{appConfig.profile.email}</span>
              </div>
              <EllipsisVertical className="ml-auto size-4" />
            </>}
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="right" sideOffset={12} className="z-[60] w-56 rounded-lg">
          <DropdownMenuLabel>{appConfig.profile.name}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => { navigate('/settings'); onNavigate(); }}><Settings2 className="size-4" />Settings</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem></SidebarMenu>
  );
}
