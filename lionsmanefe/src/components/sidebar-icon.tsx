import { Link } from '@tanstack/react-router';
import MushroomIcon from '~icons/noto/mushroom';

import { cn } from '#/lib/utils.ts';

import {
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  sidebarMenuButtonVariants,
} from './ui/sidebar';

export function SidebarIcon() {
  return (
    <SidebarHeader>
      <SidebarMenu>
        <Link to="/dash">
          <SidebarMenuItem
            className={cn(
              sidebarMenuButtonVariants({
                variant: 'default',
                size: 'default',
              }),
              'group-data-[collapsible=icon]:p-0!',
              'data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground',
            )}
          >
            <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg">
              <MushroomIcon className="size-4" />
            </div>
            <div className="flex flex-col gap-0.5 leading-none group-data-[collapsible=icon]:hidden">
              <span className="font-medium">Lionsmane</span>
            </div>
          </SidebarMenuItem>
        </Link>
      </SidebarMenu>
    </SidebarHeader>
  );
}
